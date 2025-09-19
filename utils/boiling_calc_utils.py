import math
from constant import R

def celsius_to_kelvin(c):
    """Convert Celsius to Kelvin"""
    return c + 273.15

def kelvin_to_celsius(k):
    """Convert Kelvin to Celsius"""
    return k - 273.15

def calculate_t2(P1, T1, P2, Hvap):
    """Calculate final boiling point T2 given pressures and Hvap"""
    ln_P2_P1 = math.log(P2 / P1)
    inv_T2 = 1 / T1 - (R * ln_P2_P1) / Hvap
    return 1 / inv_T2

def calculate_p2(P1, T1, T2, Hvap):
    """Calculate final pressure P2 given temperatures and Hvap"""
    inv_T2 = 1 / T2
    ln_P2_P1 = (1 / T1 - inv_T2) * Hvap / R
    return P1 * math.exp(ln_P2_P1)
