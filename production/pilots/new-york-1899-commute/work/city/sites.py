"""Места вех детального квартала 1899 года — метры от City Hall (x восток, y север), как в common.P.
Привязка: перекрёстки из NYC Street Centerline (Park Row × Frankfort St = (63, −88), Nassau St × Spruce St = (13, −123)),
ось Бруклинского моста — по нынешней оси проезжей части (BROOKLYN BRG), середина пролёта 40.7057, −73.9964.
Размеры пятен — ПРИБЛИЗИТЕЛЬНО, по общеизвестным габаритам; точные обмеры не сверялись."""
import math
from common import along as along_km

# улицы нынешней сети, которых в 1899 году не было (в деление на кварталы не идут)
NOT_1899 = {'AVE OF THE FINEST', 'CONNECTOR', 'CARDINAL HAYES PL', 'BROOKLYN BRG', 'ROBERT F WAGNER SR PL', 'POLICE PLZ',
            'BROOKLYN BRIDGE ENTRANCE RAMP', 'BROOKLYN BRIDGE EXIT RAMP'}

# дома, которые стоят и сейчас, но в 1899 году были ниже: (широта, долгота, высота тогда, что это)
H_THEN = [
    (40.71168, -74.00605, 56.0, '41 Park Row (New York Times): 13 этажей в 1889, надстроен в 1903–1905'),
]

# ось моста: точка на оси у Park Row и направление к Бруклину
BR_O = (152.0, -124.0)
BR_D = (0.7052, -0.7090)
BR_N = (BR_D[1], -BR_D[0])                 # вправо от оси, если смотреть на Бруклин (к югу)
BR_T_TERM = -87.0                          # фасад станции на красной линии Park Row, м вдоль оси от BR_O
BR_T_ANCH = 407.0                          # манхэттенский анкерный массив
BR_T_TOW1 = 691.0                          # манхэттенская башня
BR_T_TOW2 = 1177.0                         # бруклинская башня (пролёт 486 м)
BR_T_ANCH2 = 1461.0                        # бруклинский анкерный массив


# Broadway от Bowling Green до Chambers St: высотки 1899 года стояли вдоль него, на Park Row и Nassau St
BWAY = ((-650.0, -924.0), (-26.0, 152.0))


def tall_ok(x, y):
    (ax, ay), (bx, by) = BWAY
    t = max(0.0, min(1.0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)))
    return math.hypot(x - (ax + (bx - ax) * t), y - (ay + (by - ay) * t)) < 330.0


RAIL = {'BROADWAY', 'PARK ROW', 'PARK ROW 1899', 'BOWERY', 'CHAMBERS ST', 'CENTRE ST', 'W  BROADWAY', 'CHATHAM SQ', 'E  BROADWAY',
        'CHURCH ST', 'CANAL ST', 'GRAND ST', 'FULTON ST'}
BUSY = RAIL | {'NASSAU ST', 'FRANKFORT ST', 'WILLIAM ST', 'PEARL ST', 'VESEY ST', 'BARCLAY ST', 'MURRAY ST', 'WARREN ST', 'SOUTH ST'}


def br(t, s=0.0):
    """Точка: t м вдоль оси моста, s м вправо от оси."""
    return (BR_O[0] + BR_D[0] * t + BR_N[0] * s, BR_O[1] + BR_D[1] * t + BR_N[1] * s)


def quad(c0, d, n, a, b):
    """Прямоугольник от угла c0: a м вдоль d и b м вдоль n (против часовой, если n слева от d)."""
    return [c0, (c0[0] + d[0] * a, c0[1] + d[1] * a), (c0[0] + d[0] * a + n[0] * b, c0[1] + d[1] * a + n[1] * b),
            (c0[0] + n[0] * b, c0[1] + n[1] * b)]


# Park Row 1899 года: вдоль восточного края City Hall Park, затем прямо к Chatham Square. Ширина улицы у парка ~25 м.
PR_D = (0.84, 0.54)                         # вдоль Park Row на северо-восток (у парка)
PR_E = (0.54, -0.84)                        # от Park Row вглубь квартала, на юго-восток
PARK_ROW_1899 = [(-6.0, -87.0), (63.0, -65.0), (97.0, -43.0), (200.0, -21.0), (311.0, -4.0), (431.0, 25.0)]
EXTRA_STREETS = [('PARK ROW 1899', 17.0, PARK_ROW_1899)]
# эстакада City Hall branch над Park Row и Third Avenue El над Bowery (ось — по осям улиц)
EL_PATH = [(100.0, -41.0), (200.0, -21.0), (311.0, -4.0), (431.0, 25.0), (490.0, 41.0), (584.0, 59.0), (622.0, 73.0), (672.0, 100.0),
           (722.0, 141.0), (757.0, 200.0), (781.0, 246.0), (806.0, 302.0), (831.0, 364.0), (860.0, 426.0), (892.0, 496.0), (944.0, 626.0)]


def drop_street(name, pts):
    """Нынешние отрезки, которых в 1899 году не было: Park Row в обход съездов моста."""
    return name == 'PARK ROW' and any(0.0 < x < 425.0 for x, y in pts)


SITES = {
    # The World (Pulitzer) Building, 1890–1955: Park Row и Frankfort St, ~35 × 41 м
    'world': {'r': quad((47.6, -90.3), PR_E, PR_D, 41.0, 35.0)},
    # New York Tribune Building, 1875–1966: Nassau St и Spruce St, ~28 × 30 м (до надстройки 1905 года)
    'tribune': {'r': quad((4.0, -118.0), PR_E, PR_D, 30.0, 25.0)},
    # подход и станция Бруклинского моста: полоса вдоль оси
    'bridge': {'r': [br(BR_T_TERM - 4, 19), br(BR_T_ANCH + 60, 19), br(BR_T_ANCH + 60, -19), br(BR_T_TERM - 4, -19)]},
    # кладбище St. Paul's Chapel: весь квартал Broadway – Vesey – Church – Fulton (цело и сейчас); рядовых домов тут не было.
    # Оси как в lm_chapel: s — вдоль (-0.839, 0.543) на запад, t — вдоль (-0.543, -0.839) на юг. 'real': настоящие дома (часовню) не убирать.
    'churchyard': {'r': [(-0.839 * s_ - 0.543 * t_, 0.543 * s_ - 0.839 * t_) for s_, t_ in ((108, 256), (108, 315), (239, 315), (239, 256))],
                   'real': True},
}
