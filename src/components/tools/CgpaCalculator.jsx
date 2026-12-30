import { useMemo, useState } from 'react';
import { GraduationCap, Percent, Plus, Trash2, Copy } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

const FORMULAS = [
  { id: 'cbse', label: 'CBSE / Standard (CGPA × 9.5)', mult: 9.5, offset: 0 },
  { id: 'ten', label: 'Direct 10× Scale (CGPA × 10)', mult: 10, offset: 0 },
  { id: 'vtu', label: 'VTU / Engineering ((CGPA − 0.75) × 10)', mult: 10, offset: -7.5 },
  { id: 'mumbai', label: 'Mumbai Univ (7.1 × CGPA + 11)', mult: 7.1, offset: 11 },
];

export default function CgpaCalculator({ onNotify }) {
  const [tab, setTab] = useState('cgpa'); // cgpa | sgpa | marks
  const [cgpa, setCgpa] = useState(8.4);
  const [formulaId, setFormulaId] = useState('cbse');

  const [semesters, setSemesters] = useState([
    { id: 1, name: 'Semester 1', sgpa: 8.2, credits: 20 },
    { id: 2, name: 'Semester 2', sgpa: 8.6, credits: 22 },
    { id: 3, name: 'Semester 3', sgpa: 8.5, credits: 22 },
  ]);

  const [obtained, setObtained] = useState(438);
  const [totalMarks, setTotalMarks] = useState(500);

  const formula = FORMULAS.find((f) => f.id === formulaId) || FORMULAS[0];

  const cgpaPct = useMemo(() => {
    const val = Math.max(0, Math.min(10, Number(cgpa) || 0));
    return Math.max(0, Math.min(100, val * formula.mult + formula.offset));
  }, [cgpa, formula]);

  const overallCgpa = useMemo(() => {
    const totalCred = semesters.reduce((s, sem) => s + Math.max(0, Number(sem.credits) || 0), 0);
    if (totalCred === 0) return 0;
    const weighted = semesters.reduce(
      (s, sem) => s + Math.max(0, Number(sem.sgpa) || 0) * Math.max(0, Number(sem.credits) || 0),
      0
    );
    return weighted / totalCred;
  }, [semesters]);

  const marksPct = useMemo(() => {
    const tot = Math.max(1, Number(totalMarks) || 1);
    const obt = Math.max(0, Number(obtained) || 0);
    return (obt / tot) * 100;
  }, [obtained, totalMarks]);

  const gradeBadge = (pct) => {
    if (pct >= 75) return 'First Class with Distinction';
    if (pct >= 60) return 'First Class';
    if (pct >= 50) return 'Second Class';
    if (pct >= 35) return 'Pass';
    return 'Needs Improvement';
  };

  return (
    <div>
      <div className="segmented" role="tablist" aria-label="Academic calculator mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'cgpa'}
          className={`seg-btn ${tab === 'cgpa' ? 'active' : ''}`}
          onClick={() => setTab('cgpa')}
        >
          <GraduationCap size={14} /> CGPA to Percentage
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'sgpa'}
          className={`seg-btn ${tab === 'sgpa' ? 'active' : ''}`}
          onClick={() => setTab('sgpa')}
        >
          SGPA to CGPA
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'marks'}
          className={`seg-btn ${tab === 'marks' ? 'active' : ''}`}
          onClick={() => setTab('marks')}
        >
          <Percent size={14} /> Marks Percentage
        </button>
      </div>

      {tab === 'cgpa' && (
        <div className="two-col-tool">
          <div style={{ display: 'grid', gap: 14 }}>
            <div className="field">
              <label htmlFor="cgpa-input">Enter CGPA (out of 10)</label>
              <input
                id="cgpa-input"
                type="number"
                step="0.01"
                min="0"
                max="10"
                className="input mono"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="cgpa-formula">Conversion formula</label>
              <select
                id="cgpa-formula"
                className="select"
                value={formulaId}
                onChange={(e) => setFormulaId(e.target.value)}
              >
                {FORMULAS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="calc-result-card">
            <div className="stat-label">Equivalent percentage</div>
            <div className="calc-hero-num tabular">{cgpaPct.toFixed(2)}%</div>
            <div className="calc-rows tabular">
              <div>
                <span>Division</span>
                <strong>{gradeBadge(cgpaPct)}</strong>
              </div>
              <div>
                <span>Formula used</span>
                <strong>{formula.label}</strong>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-block"
              onClick={async () => {
                await copyToClipboard(`${cgpa} CGPA = ${cgpaPct.toFixed(2)}% (${formula.label})`);
                onNotify('Copied CGPA conversion.');
              }}
            >
              <Copy size={14} /> Copy result
            </button>
          </div>
        </div>
      )}

      {tab === 'sgpa' && (
        <div className="two-col-tool">
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="field-label">Semesters &amp; Credits</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setSemesters((p) => [
                    ...p,
                    { id: Date.now(), name: `Semester ${p.length + 1}`, sgpa: 8.0, credits: 20 },
                  ])
                }
              >
                <Plus size={14} /> Add semester
              </button>
            </div>

            {semesters.map((sem) => (
              <div key={sem.id} className="invoice-item-row">
                <input
                  className="input"
                  value={sem.name}
                  onChange={(e) =>
                    setSemesters((p) =>
                      p.map((x) => (x.id === sem.id ? { ...x, name: e.target.value } : x))
                    )
                  }
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  className="input mono"
                  value={sem.sgpa}
                  aria-label="SGPA"
                  onChange={(e) =>
                    setSemesters((p) =>
                      p.map((x) => (x.id === sem.id ? { ...x, sgpa: e.target.value } : x))
                    )
                  }
                />
                <input
                  type="number"
                  min="1"
                  className="input mono"
                  value={sem.credits}
                  aria-label="Credits"
                  onChange={(e) =>
                    setSemesters((p) =>
                      p.map((x) => (x.id === sem.id ? { ...x, credits: e.target.value } : x))
                    )
                  }
                />
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 36, height: 38 }}
                  disabled={semesters.length === 1}
                  onClick={() => setSemesters((p) => p.filter((x) => x.id !== sem.id))}
                  aria-label="Remove semester"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="calc-result-card">
            <div className="stat-label">Weighted overall CGPA</div>
            <div className="calc-hero-num tabular">{overallCgpa.toFixed(2)}</div>
            <div className="calc-rows tabular">
              <div>
                <span>Approx. percentage (×9.5)</span>
                <strong>{(overallCgpa * 9.5).toFixed(2)}%</strong>
              </div>
              <div>
                <span>Total credits</span>
                <strong>
                  {semesters.reduce((s, sem) => s + Math.max(0, Number(sem.credits) || 0), 0)}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'marks' && (
        <div className="two-col-tool">
          <div style={{ display: 'grid', gap: 14 }}>
            <div className="field">
              <label htmlFor="marks-obt">Marks obtained</label>
              <input
                id="marks-obt"
                type="number"
                min="0"
                className="input mono"
                value={obtained}
                onChange={(e) => setObtained(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="marks-tot">Total maximum marks</label>
              <input
                id="marks-tot"
                type="number"
                min="1"
                className="input mono"
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
              />
            </div>
          </div>

          <div className="calc-result-card">
            <div className="stat-label">Calculated percentage</div>
            <div className="calc-hero-num tabular">{marksPct.toFixed(2)}%</div>
            <div className="calc-rows tabular">
              <div>
                <span>Standing</span>
                <strong>{gradeBadge(marksPct)}</strong>
              </div>
              <div>
                <span>Approx. CGPA (÷ 9.5)</span>
                <strong>{Math.min(10, marksPct / 9.5).toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
