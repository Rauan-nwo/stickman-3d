# -*- coding: utf-8 -*-
"""
synth_l002.py — процедурные звуки L002: графика, интерфейс, камера (синтез) + заготовки мира на случай, если записи CC0 нет.
Подключается в конце synth.py (GEN.update). Правила синтеза — wiki/craft/sound-design-longform.md §6а: без тонов, скользящих
по высоте голоса с вибрато; подложек и «шума» здесь нет — только короткие события.
"""
import numpy as np
from synth import (SR, tvec, addp, norm, lp, hp, bp, env_ar, decay, noise, rng, whoosh, thump, bell_partials, click, tick_run,
                   beep, marker, paper, hum, motor, creak, cloth, knock, key_jingle, glint, reverse_swell, type_run)


def _tone(f, dur, tau, harm=(1, .3, .1)):
    t = tvec(dur); return sum(a * np.sin(2 * np.pi * f * (k + 1) * t) for k, a in enumerate(harm)) * decay(len(t), tau)


def _at(x, sec):
    return np.r_[np.zeros(int(sec * SR)), x]


def ui_pop(seed=1):
    """мягкий «поп» интерфейса: короткая нота вверх + щелчок"""
    t = tvec(.18); f = 700 + 500 * (1 - np.exp(-t / .03)) + 80 * (seed % 3)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ar(len(t), .004, .05)
    return norm(lp(addp(y, .25 * click(seed, 3500, .002, 0, .01, .18)), 8000), .8)


def notify(seed=1):
    """уведомление телефона: два мягких колокольчика (кварта вверх), без вибрато"""
    t = tvec(.6); y = np.zeros(len(t))
    for k, f in enumerate([1046.5, 1396.9]):
        o = int(k * .11 * SR); y[o:] += bell_partials(t[:len(t) - o], f, [1, 2.0, 3.0], [.22, .12, .06], [1, .3, .1])
    return norm(y, .8)


def msg_send(seed=1):
    return norm(addp(whoosh(.32, .2, 900, 5000, 6000, .7, seed, 1.6, 3.0), .25 * _tone(1568, .12, .04)))


def spinner(dur=1.0, seed=1):
    return tick_run(max(3, int(dur * 8)), dur, seed, 2200, accel=False) * .7


def hold_music(dur=1.3, seed=1):
    """музыка ожидания из трубки: ноты мажорного арпеджио в телефонной полосе 300–3400 Гц"""
    notes = [523.25, 659.25, 783.99, 659.25, 587.33]; n = int(dur * SR); step = dur / 5; y = np.zeros(n + SR)
    for k in range(5):
        o = int(k * step * SR); z = _tone(notes[k], step * 1.4, step * .6, (1, .5, .2, .1)); y[o:o + len(z)] += z
    return norm(bp(y[:n + int(.2 * SR)], 300, 3400), .6)


def bot_giggle(seed=1):
    """кубик Grok хихикает: три коротких электронных «пика» вниз — не голос"""
    y = np.zeros(int(.45 * SR))
    for k, f in enumerate([1760, 1480, 1245]):
        o = int(k * .11 * SR); z = _tone(f, .07, .03, (1, .2)); y[o:o + len(z)] += z
    return norm(y, .7)


def bot_sigh(seed=1):
    return norm(whoosh(.7, .25, 1800, 900, 500, 1.2, seed, 1.5, 1.2), .6)


def beat_hit(seed=1):
    """удар камеры на слове: глухой толчок + короткий воздух (тише рывка)"""
    return norm(addp(thump(.2, 120, 70, .04, .15, seed, 900, .2), .4 * whoosh(.14, .07, 900, 2600, 1500, .8, seed)))


def hit_red(seed=1):
    """красная вспышка (EVIL, красная строка): низкий удар + короткий тёмный аккорд ля-минор"""
    t = tvec(1.0)
    ch = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((110, 1), (130.8, .6), (164.8, .5), (220, .3))) * decay(len(t), .35)
    return norm(addp(thump(.6, 95, 45, .2, .35, seed, 1500, .5), .5 * ch))


def screens(on=True, seed=1, n=6):
    """мониторы зала: серия щелчков питания + мягкий «вдох» кинескопа (вкл) / стихающий гул (выкл)"""
    y = np.zeros(int(1.0 * SR)); r = rng(seed)
    for k in range(n):
        o = int((k * .05 + .01 * r.random()) * SR); c = click(seed + k, 2600 + 300 * r.random(), .003, 400, .01, .06) * (.6 + .4 * r.random()); y[o:o + len(c)] += c
    m = int(.8 * SR)
    if on: y[:m] += .3 * hum(.8, 100, (1, .4, .2), 0.0, seed) * np.linspace(0, 1, m) ** .5 * np.linspace(1, 0, m)
    else: y[:m] += .3 * hum(.8, 100, (1, .4, .2), 0.0, seed) * np.linspace(1, 0, m) ** 2
    return norm(y)


def power(up=True, dur=.9, seed=1):
    """стойки загораются / свет гаснет: реле-щелчок + низкий гул постоянной высоты"""
    t = tvec(dur); g = (t / dur) ** .5 if up else (1 - t / dur) ** 2
    y = .5 * hum(dur, 60, (1, .5, .3, .15), 0.0, seed) * g * np.minimum(1, (dur - t) / .15)
    return norm(addp(y, (.9 if up else .6) * thump(.25, 160, 90, .04, .5, seed, 3000, .4)))


def tag_flip(seed=1):
    return norm(addp(click(seed, 2400, .003, 700, .02, .1), .5 * paper(.18, seed, 'flick'), _at(.6 * click(seed + 1, 1800, .003, 500, .02, .08), .07)))


def needle(seed=1):
    return norm(addp(tick_run(5, .25, seed, 3800, accel=False) * .5, _at(click(seed, 3000, .002, 1200, .015, .08), .25)))


def spring(seed=1):
    """мультяшная пружинка: затухающее колебание частоты вокруг 330 Гц (не скользит, как голос)"""
    t = tvec(.5); f = 330 * (1 + .25 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / .15))
    return norm(addp(np.sin(2 * np.pi * np.cumsum(f) / SR) * decay(len(t), .16), .2 * click(seed, 2000, .003, 0, .01, .1)))


def meter_spin(dur=1.4, seed=1):
    return norm(addp(tick_run(max(6, int(dur * 14)), dur, seed, 1600, accel=True) * .7, .35 * motor(dur, seed, 95)))


def ticker_jump(seed=1):
    return norm(addp(tick_run(7, .22, seed, 2000, accel=False) * .7, _at(.5 * _tone(1318.5, .35, .12, (1, .25)), .2)))


def crack(seed=1):
    y = np.zeros(int(.4 * SR)); r = rng(seed)
    for k in range(9):
        o = int((k * .025 + .01 * r.random()) * SR); c = click(seed + k, 1500 + 2500 * r.random(), .002, 0, .006, .03); y[o:o + len(c)] += c * (1 - k / 12)
    return norm(addp(y, .5 * thump(.3, 110, 60, .05, .2, seed)))


def crumble(seed=1):
    n = int(1.0 * SR)
    return norm(lp(addp(bp(noise(n, seed, 'pink'), 400, 5000) * env_ar(n, .05, .35), .6 * thump(.6, 80, 40, .2, .3, seed)), 8000))


def paper_tear(seed=1):
    n = int(.35 * SR); t = tvec(.35); r = rng(seed)
    return norm(lp(bp(noise(n, seed), 1500, 7000) * (np.sin(np.pi * t / .35) ** .5) * (1 + .6 * (r.random(n) > .97)), 9000))


def phone_buzz(dur=.5, seed=1):
    n = int(dur * SR); t = tvec(dur); am = ((t % .25) < .17).astype(float)
    return norm(lp((np.sin(2 * np.pi * 150 * t) + .5 * np.sin(2 * np.pi * 300 * t) + .3 * bp(noise(n, seed), 800, 3000)) * am, 4000), .6)


def lamp_on(seed=1):
    t = tvec(.5); return norm(hum(.5, 120, (1, .5, .2), 0.0, seed) * np.sin(np.pi * t / .5) ** 2, .5)


def tv_hum(dur=2.0, seed=1):
    """гул телевизора: низкий гул 60 Гц, без строчного писка и без шипения"""
    return norm(hum(dur, 60, (1, .6, .2), 0.0, seed), .4)


def tv_blip(seed=1):
    return norm(addp(click(seed, 1800, .003, 300, .03, .1), .3 * hum(.25, 60, (1, .5), 0.0, seed) * decay(int(.25 * SR), .08)))


def phone_line(dur=.9, seed=1):
    t = tvec(dur); return norm(bp(np.sin(2 * np.pi * 425 * t) * np.sin(np.pi * t / dur) ** .3, 300, 3400), .4)


def paper_plane(seed=1):
    return norm(addp(.7 * whoosh(.45, .3, 600, 2600, 1400, 1.0, seed, 1.8, 2.0), _at(.6 * paper(.2, seed, 'slap'), .38)))


def scale_drop(seed=1):
    t = tvec(1.0); ring = bell_partials(t, 420 + 30 * (seed % 3), [1, 2.76, 5.4], [.35, .2, .1], [1, .4, .2])
    return norm(addp(thump(.5, 140, 60, .12, .6, seed, 2500, .5), .35 * ring))


def lamp_swing(seed=1):
    return norm(addp(.7 * creak(.25, seed, 140), _at(.5 * creak(.22, seed + 1, 160), .4)))


def stack_drop(seed=1):
    return norm(addp(paper(.3, seed, 'slap'), .8 * thump(.35, 130, 70, .06, .4, seed, 1800, .5)))


def finger_snap(seed=1):
    m = int(.05 * SR)
    return norm(addp(click(seed, 3200, .0015, 1600, .01, .08), .4 * bp(noise(m, seed), 2000, 7000) * decay(m, .008)))


def bell_strike_syn(seed=1, f=392.0, dur=3.0):
    t = tvec(dur); y = bell_partials(t, f, [.5, 1, 1.19, 1.5, 2.0, 2.52, 3.0], [2.2, 1.6, 1.1, .9, .7, .5, .35], [.6, 1, .5, .45, .35, .2, .1])
    return norm(addp(y, .5 * knock(seed, 900, 1, .1)))


def _rep(fn, n, gap):
    return norm(addp(*[_at(fn(k), k * gap) for k in range(n)]))


GEN_L002 = {
    'beat': lambda s, d=None: beat_hit(s),
    'hit.red': lambda s, d=None: hit_red(s),
    'notify': lambda s, d=None: notify(s),
    'msg.send': lambda s, d=None: msg_send(s),
    'ui.pop': lambda s, d=None: ui_pop(s),
    'ui.click': lambda s, d=None: click(s, 2800, .002, 900, .012, .07),
    'spinner': lambda s, d=1.0: spinner(d or 1.0, s),
    'hold.music': lambda s, d=1.3: hold_music(d or 1.3, s),
    'bot.giggle': lambda s, d=None: bot_giggle(s),
    'bot.sigh': lambda s, d=None: bot_sigh(s),
    'wink': lambda s, d=None: glint(s, .4),
    'screens.on': lambda s, d=None: screens(True, s),
    'screens.off': lambda s, d=None: screens(False, s),
    'power.down': lambda s, d=None: power(False, .9, s),
    'rack.on': lambda s, d=None: power(True, .9, s),
    'rack.hum': lambda s, d=1.2: norm(hum(d or 1.2, 60, (1, .5, .3, .15), 0.0, s) * np.sin(np.pi * tvec(d or 1.2) / (d or 1.2)) ** .5, .5),
    'flood.on': lambda s, d=1.2: _rep(lambda k: thump(.3, 120, 70, .05, .6, s + k, 2500, .3), 3, (d or 1.2) / 3),
    'tag.flip': lambda s, d=None: tag_flip(s),
    'needle': lambda s, d=None: needle(s),
    'spring': lambda s, d=None: spring(s),
    'meter.spin': lambda s, d=1.4: meter_spin(d or 1.4, s),
    'ticker.jump': lambda s, d=None: ticker_jump(s),
    'crack': lambda s, d=None: crack(s),
    'crumble': lambda s, d=None: crumble(s),
    'ticks.marks': lambda s, d=.5: marker(d or .5, s, 12),
    'eraser': lambda s, d=.8: norm(lp(cloth(d or .8, s), 3000)),
    'typing.post': lambda s, d=1.0: type_run(max(4, int((d or 1) * 10)), d or 1.0, s) * .6,
    'typing.phone': lambda s, d=.8: tick_run(max(3, int((d or .8) * 7)), d or .8, s, 2600, accel=False) * .6,
    'scale.drop': lambda s, d=None: scale_drop(s),
    'scale.creak': lambda s, d=None: creak(.5, s, 120),
    'shadow.swell': lambda s, d=None: norm(addp(.6 * reverse_swell(.4, s), _at(thump(.6, 70, 40, .2, 0, s, 300, .2), .38))),
    'lamp.on': lambda s, d=None: lamp_on(s),
    'lamp.swing': lambda s, d=None: lamp_swing(s),
    'tv.hum': lambda s, d=2.0: tv_hum(d or 2.0, s),
    'tv.blip': lambda s, d=None: tv_blip(s),
    'phone.line': lambda s, d=.9: phone_line(d or .9, s),
    'page.tear': lambda s, d=None: paper_tear(s),
    'paper.plane': lambda s, d=None: paper_plane(s),
    'laptop.open': lambda s, d=None: norm(addp(.5 * creak(.3, s, 200), click(s, 1500, .003, 400, .02, .1))),
    'gate.open': lambda s, d=None: norm(addp(creak(.8, s, 50), .5 * thump(.4, 90, 50, .1, .3, s))),
    'finger.snap': lambda s, d=None: finger_snap(s),
    'stack.drop': lambda s, d=None: stack_drop(s),
    'phone.buzz': lambda s, d=.5: phone_buzz(d or .5, s),
    # заготовки мира (основной источник — записи CC0 в palette_rec.json; синтез — только если записи нет)
    'bell.strike': lambda s, d=None: bell_strike_syn(s),
    'boxing.bell': lambda s, d=None: norm(addp(bell_strike_syn(s, 1046.5, 1.2), _at(bell_strike_syn(s, 1046.5, 1.2), .28))),
    'gavel': lambda s, d=None: norm(addp(knock(s, 700, 1, .1), .6 * thump(.3, 180, 100, .05, .5, s, 3000, .3))),
    'confetti.fall': lambda s, d=1.6: norm(lp(cloth(d or 1.6, s), 5000), .4),
    'confetti.pop': lambda s, d=None: norm(addp(thump(.2, 200, 100, .02, .8, s, 5000, .8), .4 * paper(.4, s, 'slide'))),
    'punch.pad': lambda s, d=1.2: _rep(lambda k: thump(.15, 160, 90, .03, .7, s + k, 2500, .6), max(1, int((d or 1.2) / .28)), .28),
    'cork.pop': lambda s, d=None: norm(addp(click(s, 900, .004, 500, .02, .1), .3 * whoosh(.25, .05, 1500, 3000, 2000, .8, s))),
    'spark': lambda s, d=None: crack(s + 3),
    'cable.unplug': lambda s, d=None: norm(addp(click(s, 1800, .003, 600, .02, .08), _at(.6 * click(s + 1, 2600, .002, 0, .01, .05), .05))),
    'tape.rip': lambda s, d=None: paper_tear(s + 7),
    'safe.open': lambda s, d=None: norm(addp(creak(.7, s, 45), .6 * thump(.3, 100, 60, .06, .5, s, 2000, .4))),
    'safe.close': lambda s, d=None: norm(addp(thump(.6, 85, 45, .15, .7, s, 2500, .6), _at(.5 * click(s, 2200, .003, 600, .02, .1), .05))),
    'safe.handle': lambda s, d=None: norm(addp(tick_run(5, .35, s, 1400, accel=False), _at(click(s, 1600, .003, 500, .03, .1), .35))),
    'truck.arrive': lambda s, d=2.4: motor(d or 2.4, s, 55),
    'coins.pour': lambda s, d=None: key_jingle(s, .5),
    'shovel.dig': lambda s, d=None: norm(lp(addp(paper(.3, s, 'slap'), .5 * thump(.2, 150, 90, .03, .4, s, 3000, .8)), 6000)),
    'paper.flap': lambda s, d=None: paper(.5, s, 'slide'),
    'steam.puff': lambda s, d=None: norm(lp(whoosh(.7, .15, 400, 1200, 500, 1.4, s, 1.2, 1.4, body=.5), 2500)),
    'turbine.roar': lambda s, d=2.5: motor(d or 2.5, s, 70),
    'fence.rattle': lambda s, d=None: _rep(lambda k: click(s + k, 2200, .003, 800, .02, .06) * (1 - k / 12), 10, .06),
    'crowd.cheer': lambda s, d=1.8: norm(lp(cloth(d or 1.8, s), 1500), .5),
    'calculator': lambda s, d=None: beep(2900, .04, 4, .09, s),
    'scroll.unroll': lambda s, d=None: paper(.8, s, 'slide'),
    'paper.fold': lambda s, d=None: norm(addp(paper(.25, s, 'slide'), _at(.6 * paper(.15, s, 'slap'), .2))),
    'mug.set': lambda s, d=None: norm(addp(knock(s, 900, 1, .1), .4 * thump(.2, 200, 120, .03, .4, s, 3000, .5))),
    'keys.drop': lambda s, d=None: norm(addp(key_jingle(s, .4), .5 * thump(.25, 160, 90, .04, .5, s, 3000, .5))),
    'metal.clunk': lambda s, d=None: norm(addp(thump(.5, 110, 55, .1, .6, s, 3000, .6), .3 * bell_partials(tvec(.6), 310, [1, 2.4, 4.1], [.2, .12, .06], [1, .5, .2]))),
    'sand.pour': lambda s, d=1.2: norm(lp(cloth(d or 1.2, s), 4000), .4),
    'leaves.roll': lambda s, d=1.4: cloth(d or 1.4, s),
    'wood.knock': lambda s, d=None: knock(s),
    # 20.11 (звук под новую постановку act.js): скрип петель дверцы (сейф, двери) на всё время поворота; комок бумаги в кулаке
    'hinge.creak': lambda s, d=.5: norm(creak(max(.25, d or .5), s, 38 + 6 * (s % 3))),
    'paper.crumple': lambda s, d=.3: norm(_rep(lambda k: paper(.07, s + k, 'flick') * (.6 + .4 * ((k * 7 + s) % 5) / 4), max(4, int((d or .3) / .045)), .045)),
}
