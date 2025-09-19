import math
from flask import Flask, jsonify, request, render_template
from utils.boiling_calc_utils import (celsius_to_kelvin, 
                                      kelvin_to_celsius, 
                                      calculate_p2, 
                                      calculate_t2)

app = Flask(__name__)

# Serve HTML Page
@app.route("/")
def index():
    return render_template("home.html")

# Serve Boiling Page
@app.route("/boiling-calc")
def boiling_calc_page():
    return render_template("calculator.html")


# API Endpoint
@app.route("/api/calculate", methods = ["POST"])
def boiling_point_calculate_api():
    data = request.json
    P1 = float(data.get('P1'))
    T1 = celsius_to_kelvin(float(data.get('T1')))
    Hvap = float(data.get('Hvap')) * 1000 

    P2 = data.get("P2")
    T2 = data.get("T2")

    if P2:
        P2 = float(P2)
        T2_kelvin = calculate_t2(P1, T1, P2, Hvap)
        T2_c = math.ceil(kelvin_to_celsius(T2_kelvin))
        return jsonify({"T2": T2_c, "P2": P2})

    elif T2:
        T2 = celsius_to_kelvin(float(T2))
        P2_calc = math.ceil(calculate_p2(P1, T1, T2, Hvap))
        return jsonify({"T2": float(data.get('T2')), "P2": P2_calc})
    else:
        return jsonify({"error": "Either P2 or T2 must be provided"}), 400

@app.route("/altimeter")
def altimeter_page():
    return render_template("altimeter.html")

if __name__ == '__main__':
    app.run(debug=True)
