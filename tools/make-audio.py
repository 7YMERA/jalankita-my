"""Writes the site's music and street sounds. Everything is made here from maths: no samples, no licences.
Each file is a perfect loop, with a little of itself on both ends so MP3 padding can't leave a gap.
  python tools/make-audio.py OUT_DIR      (needs numpy and ffmpeg)
"""
import numpy as np, subprocess, sys, os
OUT = sys.argv[1]; SR = 44100; rng = np.random.default_rng(13)
BPM = 84; BEAT = 60 / BPM; BARS = 24; LEN = int(round(BARS * 4 * BEAT * SR)); PAD = int(.25 * SR)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR

def put(buf, t, s, g=1., pan=0.):
    """mix a sound in at t seconds; anything past the end wraps round to the start"""
    n = buf.shape[1]; i = (int(t * SR) + np.arange(len(s))) % n; a = (pan + 1) * np.pi / 4
    np.add.at(buf[0], i, s * g * np.cos(a) * 1.414); np.add.at(buf[1], i, s * g * np.sin(a) * 1.414)
def band(x, lo, hi, soft=.35):
    """circular band filter, so loops stay loops"""
    f = np.fft.rfftfreq(x.shape[-1], 1 / SR) + 1e-9; m = 1 / (1 + (lo / f) ** (2 / soft)) / (1 + (f / hi) ** (2 / soft)); return np.fft.irfft(np.fft.rfft(x) * m, x.shape[-1])
def room(buf, secs, wet, dark=3800):
    n = buf.shape[1]; k = int(secs * SR); out = buf.copy()
    for c in (0, 1):
        ir = np.zeros(n); ir[:k] = rng.standard_normal(k) * np.exp(-6.2 * np.arange(k) / k) * (1 - np.exp(-np.arange(k) / (.012 * SR))); ir = band(ir, 180, dark); ir /= np.sqrt((ir ** 2).sum())
        out[c] += wet * np.fft.irfft(np.fft.rfft(buf.mean(0) * .6 + buf[c] * .4) * np.fft.rfft(ir), n)
    return out
fade = lambda s, a=.004, r=.03: s * np.minimum(1, np.arange(len(s)) / (a * SR)) * np.minimum(1, (len(s) - np.arange(len(s))) / (r * SR))

# ── instruments ──
def keys(m, d, v):  # soft electric piano: a sine body with a bell that dies quickly
    t = T(d + 1.4); f = hz(m); e = np.exp(-t * (1.1 + (m - 50) * .02)); bell = np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 16) * .55 * v
    s = np.sin(2 * np.pi * f * t + bell + .7 * v * np.exp(-t * 3) * np.sin(2 * np.pi * f * t)) + .16 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4)
    return fade(s * e * np.where(t > d, np.exp(-(t - d) * 5), 1)) * v
def bass(m, d, v):
    t = T(d + .15); f = hz(m); s = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5) + .1 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)
    return fade(np.tanh(s * 1.2) * np.exp(-t * 1.5), .008, .09) * v
def gambus(m, d, v):  # plucked string
    f = hz(m); n = round(SR / f - .5); buf = rng.uniform(-1, 1, n); buf = np.convolve(np.r_[buf, buf], np.ones(5) / 5, 'same')[:n]; N = int((d + .9) * SR); out = np.empty(N); prev = 0.
    k = 0.4965
    for i in range(0, N, n):
        out[i:i + n] = buf[:max(0, min(n, N - i))]; r = np.roll(buf, 1); buf = k * (buf + r)
    x = np.arange(N) * f * (n + .5) / SR; out = np.interp(x[x < N - 1], np.arange(N), out)  # the string is a whole number of samples long, so nudge it into tune
    return fade(out, .002, .2) * v
def angklung(m, d, v):  # shaken bamboo: two tubes an octave apart, rattled about eleven times a second
    out = np.zeros(int((d + .5) * SR)); t = 0; i = 0
    while t < d:
        q = T(.34); f = hz(m) * (1 + rng.normal(0, .0012)); e = np.exp(-q * 15); s = (np.sin(2 * np.pi * f * q) + .5 * np.sin(4 * np.pi * f * q) * np.exp(-q * 12) + .07 * np.sin(2 * np.pi * f * 5.1 * q) * np.exp(-q * 60)) * e
        a = int(t * SR); shape = min(1, t / .12 + .35) * min(1, (d - t) / (d * .4) + .15); out[a:a + len(s)] += (s * shape * rng.uniform(.75, 1))[:len(out) - a]; t += .088 + rng.normal(0, .006); i += 1
    return fade(out, .003, .05) * v * .55
def bonang(m, v):
    t = T(2.2); f = hz(m); return fade(sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 2.4), (2.01, .32, 4), (2.76, .16, 8), (5.4, .05, 18)))) * v
def kompang(low, v):  # frame drum
    t = T(.4 if low else .16); f = 95 if low else 240; s = np.sin(2 * np.pi * (f * t + (18 if low else 10) * (1 - np.exp(-t * 34)) / 34 * 2)) * np.exp(-t * (11 if low else 30)); n = rng.standard_normal(len(t)) * np.exp(-t * 90) * (.1 if low else .28); return fade(s + n, .001, .02) * v
def shaker(v): t = T(.075); return np.diff(rng.standard_normal(len(t) + 1)) * np.sin(np.pi * np.minimum(1, t / .075)) ** 2 * v * .3

def write(name, buf, lufs, kbps, mono=False):
    buf = buf - buf.mean(1, keepdims=True); buf = buf / np.abs(buf).max() * .8; b = np.concatenate([buf[:, -PAD:], buf, buf[:, :PAD]], 1)
    if mono: b = b.mean(0, keepdims=True)
    raw = (b.T * 32767).astype('<i2').tobytes(); ch = str(len(b)); head = ['ffmpeg', '-hide_banner', '-nostats', '-f', 's16le', '-ar', str(SR), '-ac', ch, '-i', '-']
    r = subprocess.run([*head, '-af', 'ebur128', '-f', 'null', '-'], input=raw, capture_output=True).stderr.decode(); now = float(r.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
    subprocess.run([*head, '-af', f'volume={lufs - now:.2f}dB,alimiter=limit=.89:level=0', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-y', os.path.join(OUT, name + '.mp3')], input=raw, capture_output=True, check=True)
    print(name, f'{buf.shape[1] / SR:.3f}s', f'was {now:.1f} LUFS', os.path.getsize(os.path.join(OUT, name + '.mp3')) // 1024, 'KB')

# ── the tune: 24 bars in D. A A B, eight bars each ──
A = [(38, [57, 61, 64, 66]), (35, [57, 61, 62, 66]), (43, [54, 59, 62, 66]), (45, [55, 59, 62, 64]), (42, [57, 61, 64, 69]), (35, [57, 62, 64, 66]), (40, [55, 59, 62, 66]), (45, [55, 59, 61, 66])]
B = [(43, [59, 62, 66, 69]), (42, [57, 61, 64, 69]), (40, [55, 59, 62, 66]), (38, [54, 57, 61, 64]), (43, [59, 62, 66, 69]), (45, [55, 61, 64, 66]), (35, [57, 61, 62, 66]), (45, [55, 59, 62, 64])]
CH = A + A + B; at = lambda bar, beat: (bar * 4 + beat) * BEAT; swing = lambda b: b + (.085 if abs(b % 1 - .5) < .01 else 0)
base, band_ = np.zeros((2, LEN)), np.zeros((2, LEN))
for b, (root, ch) in enumerate(CH):
    for beat, v, d in ((0, .5, 1.6), (1.5, .34, .9), (3, .28, .8)) if b % 2 == 0 else ((0, .48, 2.2), (2.5, .33, 1.2)):
        for j, m in enumerate(ch): put(base, at(b, swing(beat)) + j * .011 + rng.normal(0, .004), keys(m, d * BEAT, v * rng.uniform(.88, 1.05)), .34, -.35 + j * .22)
    for beat, m, v in ((0, root, 1), (1.5, root + 7 if root < 43 else root - 5, .55), (2.5, root, .7), (3.5, CH[(b + 1) % BARS][0] + (2 if b % 2 else -1), .4)): put(base, at(b, swing(beat)), bass(m if m > 32 else m + 12, .8 * BEAT, v), .5)
    for k, i in enumerate((0, 2, 1, 3, 2, 3, 1, 2)):  # plucked strings, only in the fuller version
        if (b % 4 == 3 and k > 5) or rng.random() < .1: continue
        put(band_, at(b, swing(k / 2)) + rng.normal(0, .005), gambus(ch[i] + (12 if k in (3, 5) else 0), .5, .5 if k % 4 else .75), .22, .42)
    for s in range(8): put(band_, at(b, swing(s / 2)), shaker(.55 if s % 2 else .3), .16, -.4)
    for beat, low, v in ((0, 1, .85), (1, 0, .4), (1.75, 0, .3), (2.5, 1, .6), (3, 0, .5)) + (((3.5, 0, .35), (3.75, 0, .3)) if b % 4 == 3 else ()): put(band_, at(b, beat) + rng.normal(0, .004), kompang(low, v), .34, .12)
# the melody walks up, waits, and comes home. Numbers are (bar, beat, note, length in beats)
TUNE = [(0, 0, 78, 1.5), (0, 2, 81, 1), (0, 3, 78, 1), (1, 0, 76, 2.5), (2, 0, 74, 1), (2, 1, 76, 1), (2, 2, 78, 2), (3, 1, 76, 2.5), (4, 0, 81, 1.5), (4, 2, 83, 1), (4, 3, 81, 1), (5, 0, 78, 2.5), (6, 0, 76, 1), (6, 1, 78, 1), (6, 2, 74, 2), (7, 1, 73, 2.5)]
for off in (0, 8):
    for b, beat, m, d in TUNE:
        if off and (b, beat) in ((3, 1), (7, 1)): m += 5
        put(band_, at(b + off, beat), angklung(m, d * BEAT, .8), .26, -.15)
        if off: put(band_, at(b + off, beat), angklung(m - 5 if m % 12 != 1 else m - 4, d * BEAT, .5), .2, .3)
for b, beat, m, d in [(0, 0, 83, 3), (1, 0, 81, 3), (2, 0, 79, 1.5), (2, 2, 78, 1.5), (3, 0, 74, 3), (4, 0, 83, 1.5), (4, 2, 86, 1.5), (5, 0, 85, 3), (6, 0, 81, 1.5), (6, 2, 78, 1.5), (7, 0, 76, 3)]: put(band_, at(b + 16, beat), angklung(m, d * BEAT, .8), .24, -.1)
for b, beat, m in [(1, 3, 86), (3, 3.5, 88), (5, 3, 90), (7, 3, 86), (17, 2, 86), (19, 2, 81), (19, 3, 86), (21, 3, 90), (23, 2, 88), (23, 3, 85), (11, 3.5, 88), (13, 3, 90), (15, 3, 93)]: put(band_, at(b, beat), bonang(m, .5), .13, .5)
wob = 1 + .1 * np.sin(2 * np.pi * np.arange(LEN) / LEN * round(LEN / SR * 4.2)); base *= np.stack([wob, 2 - wob])
base = room(np.stack([band(c, 34, 5200) for c in base]), 2.4, .2); band_ = room(np.stack([band(c, 60, 9500) for c in band_]), 2.1, .22)
write('tune', base, -20, 96); write('tune-2036', band_, -20.5, 96)

# ── the street, 24 seconds round ──
N = 24 * SR; tt = np.arange(N) / SR; loop = lambda f: np.round(f * 24) / 24  # whole cycles only, so the ends meet
noise = lambda lo, hi: (lambda x: x / x.std())(band(rng.standard_normal(N), lo, hi))
slow = lambda k: 1 + .35 * np.sin(2 * np.pi * loop(k) * tt + rng.uniform(0, 6))
# 2026: engines idling, a motorbike squeezing past, somebody's horn
jam = np.zeros((2, N)); jam += noise(38, 170) * slow(.13) * .22 + noise(300, 1100) * slow(.08) * .06
for f, p in ((27, -.6), (31, .5), (36, 0), (24, .2)):
    f = loop(f); s = sum(np.sin(2 * np.pi * f * h * tt + rng.uniform(0, 6)) / h ** .9 for h in range(1, 12)); s = s * (1 + .25 * np.sin(2 * np.pi * loop(f / 4) * tt)); put(jam, 0, band(s, 45, 420), .11, p)
for t0, d, f0, p in ((4, 3.4, 92, -.8), (15.5, 2.8, 118, .8)):
    q = T(d); k = q / d; f = f0 * (1.12 - .2 / (1 + np.exp(-(k - .5) * 16))); ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(ph * h) / h ** .7 for h in range(1, 14)); env = np.exp(-((k - .5) / .2) ** 2); x = np.zeros(N); x[:len(s)] = s * env; x = band(x, 110, 1500)
    put(jam, t0, x[:len(s)], .34, p * .4)
for t0, d, f, p in ((2.2, .16, 415, .6), (2.5, .3, 415, .6), (10.4, .55, 370, -.7), (19, .14, 440, .3), (21.6, .7, 349, -.4)):
    q = T(d); s = sum(np.sin(2 * np.pi * f * r * q * h) / h for r in (1, 1.26) for h in (1, 2, 3, 4)); x = np.zeros(N); x[:len(s)] = fade(s, .012, .06); put(jam, t0, band(x, 250, 1700)[:len(s) + 2000], .17, p)
write('street-2026', room(jam, 1.6, .5, 1800), -27, 64, True)
# 2036: birds in the shade, a breeze, people about, a bicycle bell
day = np.zeros((2, N)); day += noise(350, 1500) * (slow(.09) - .5) * .05
for v in range(7):  # people talking, too far off to make out
    f = loop(rng.uniform(105, 230)); s = sum(np.sin(2 * np.pi * f * h * tt + 1.5 * np.sin(2 * np.pi * loop(rng.uniform(.3, .8)) * tt)) / h for h in range(1, 16)); syl = np.clip(noise(1.4, 4.2) * .8, 0, 2); put(day, 0, band(s * syl, 320, 1900), .02, rng.uniform(-.8, .8))
def koel(t0, g, p):  # the bird that wakes everyone up
    for i in range(4): q = T(.5); f = (930 + i * 55) * (1 + .16 * np.clip((q - .2) / .22, 0, 1)); s = np.sin(2 * np.pi * np.cumsum(f) / SR); s += .15 * np.sin(4 * np.pi * np.cumsum(f) / SR); put(day, t0 + i * .82, fade(s * np.where((q > .17) & (q < .2), .3, 1), .04, .12), g * (.6 + i * .13), p)
koel(3, .055, .7); koel(15.4, .035, -.8)
for i in range(34):
    t0 = rng.uniform(0, 24); f0 = rng.uniform(2600, 4600); p = rng.uniform(-.9, .9)
    for j in range(rng.integers(2, 6)): q = T(.07); f = f0 * (1 + .25 * np.sin(np.pi * q / .07 * rng.uniform(.6, 1.6))); put(day, t0 + j * .115, fade(np.sin(2 * np.pi * np.cumsum(f) / SR), .008, .03), rng.uniform(.008, .022), p)
for t0, p in ((8.6, -.5), (20.3, .5)):
    for k in (0, .17): q = T(1.1); put(day, t0 + k, fade(sum(a * np.sin(2 * np.pi * f * q) * np.exp(-q * d) for f, a, d in ((2350, 1, 5), (3910, .5, 8), (5600, .3, 12))), .001), .028, p)
write('street-2036', room(day, 1.4, .35, 5200), -29, 64, True)
# after dark: crickets, a frog or two, spoons and cups at the mamak
eve = np.zeros((2, N))
for f, r, g, p in ((4150, 17, .02, -.7), (4480, 14, .016, .6), (3700, 21, .01, .1)):
    f, r = loop(f), loop(r); put(eve, 0, np.sin(2 * np.pi * f * tt) * np.clip(np.sin(2 * np.pi * r * tt), 0, 1) ** 1.5 * np.clip(np.sin(2 * np.pi * loop(rng.uniform(.5, .9)) * tt) * 3, 0, 1), g, p)
for v in range(9): f = loop(rng.uniform(100, 220)); s = sum(np.sin(2 * np.pi * f * h * tt + 1.5 * np.sin(2 * np.pi * loop(rng.uniform(.3, .8)) * tt)) / h for h in range(1, 16)); syl = np.clip(noise(1.4, 4.2) * .9, 0, 2); put(eve, 0, band(s * syl, 280, 1700), .03, rng.uniform(-.8, .8))
for i in range(16): t0 = rng.uniform(0, 24); f = rng.uniform(2900, 5200); q = T(.25); put(eve, t0, fade(sum(a * np.sin(2 * np.pi * f * r * q) * np.exp(-q * d) for r, a, d in ((1, 1, 26), (1.53, .6, 34), (2.4, .3, 50))), .001), rng.uniform(.01, .03), rng.uniform(-.8, .8))
for t0 in (5.2, 5.75, 13.1, 13.7, 14.2): q = T(.2); put(eve, t0, fade(np.sin(2 * np.pi * 210 * q) * np.clip(np.sin(2 * np.pi * 42 * q), 0, 1), .01, .06), .05, .8)
write('street-night', room(eve, 1.5, .35, 4500), -29, 64, True)
