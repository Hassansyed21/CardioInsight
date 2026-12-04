// Runs the trained scikit-learn RandomForestClassifier (200 trees) in plain JavaScript.
// Trees and StandardScaler values are exported from rf_cvd_model.joblib and scaler.joblib.
(function (root) {
  // Build the one-hot feature row exactly as the notebook did
  // (pd.get_dummies with drop_first=True, then StandardScaler on the numeric columns).
  function encode(m, p) {
    const vals = {
      age: p.age, trestbps: p.trestbps, chol: p.chol, thalach: p.thalach, oldpeak: p.oldpeak
    };
    m.num.forEach((k, i) => { vals[k] = (vals[k] - m.mean[i]) / m.scale[i]; });
    const cats = { cp: p.cp, restecg: p.restecg, slope: p.slope, thal: p.thal, ca: p.ca, sex: p.sex, fbs: p.fbs, exang: p.exang };
    return m.features.map((f) => {
      if (f in vals) return vals[f];
      const cut = f.lastIndexOf('_');
      const col = f.slice(0, cut), level = parseFloat(f.slice(cut + 1));
      return Number(cats[col]) === level ? 1 : 0;
    });
  }
  function predict(m, p) {
    // scikit-learn compares features as float32, so round the same way
    const x = encode(m, p).map(Math.fround);
    let sum = 0;
    for (const t of m.trees) {
      let n = 0;
      while (t.l[n] !== -1) n = x[t.f[n]] <= t.t[n] ? t.l[n] : t.r[n];
      sum += t.p[n];
    }
    return sum / m.trees.length;
  }
  // Each tree's own probability of disease, in tree order (their mean is predict()).
  function votes(m, p) {
    const x = encode(m, p).map(Math.fround);
    return m.trees.map((t) => {
      let n = 0;
      while (t.l[n] !== -1) n = x[t.f[n]] <= t.t[n] ? t.l[n] : t.r[n];
      return t.p[n];
    });
  }
  const api = { predict, encode, votes };
  if (typeof module !== 'undefined') module.exports = api; else root.CardioModel = api;
})(this);
