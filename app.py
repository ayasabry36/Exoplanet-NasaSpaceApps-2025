from flask import Flask, request, jsonify, send_file
import pandas as pd
import joblib
import io
import os
from flask_cors import CORS

app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app)

# تحميل الموديل
MODEL_PATH = "model.pkl"
model = joblib.load(MODEL_PATH)

# دالة اختيارية لمعالجة البيانات قبل التنبؤ
def preprocess(df):
    # TODO: عدلي حسب إعدادات الموديل لو محتاج ترتيب أو حذف أعمدة
    return df

@app.route('/')
def home():
    return app.send_static_file('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'لم يتم رفع ملف CSV'}), 400

    file = request.files['file']
    df = pd.read_csv(file)

    X = preprocess(df)
    preds = model.predict(X)

    # لو الموديل بيرجع أرقام ومحتاجي ترجمتها لأسماء:
    label_map = {0: "False Positive", 1: "Candidate", 2: "Confirmed"}
    preds_named = [label_map.get(int(p), str(p)) for p in preds]

    df['Prediction'] = preds_named

    # حفظ النتائج مؤقتًا كـ CSV في الذاكرة
    buf = io.StringIO()
    df.to_csv(buf, index=False)
    buf.seek(0)

    # ترجعي النتائج كـ JSON للواجهة
    return jsonify({
        'results': df.to_dict(orient='records')
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
