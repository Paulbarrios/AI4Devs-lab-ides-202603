import React, { FormEvent, useMemo, useState } from 'react';
import './App.css';

type SuggestionResponse = { suggestions: string[] };

const API_BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:3010';
const MAX_CV_BYTES = 25 * 1024 * 1024;

function App() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    education: '',
    workExperience: '',
  });
  const [educationSuggestions, setEducationSuggestions] = useState<string[]>([]);
  const [experienceSuggestions, setExperienceSuggestions] = useState<string[]>([]);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const isValidEmail = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email), [form.email]);

  const fetchSuggestions = async (kind: 'education' | 'experience', value: string) => {
    if (!value.trim()) {
      if (kind === 'education') setEducationSuggestions([]);
      else setExperienceSuggestions([]);
      return;
    }
    const response = await fetch(
      `${API_BASE_URL}/suggestions/${kind}?q=${encodeURIComponent(value.trim())}`
    );
    if (!response.ok) return;
    const data: SuggestionResponse = await response.json();
    if (kind === 'education') setEducationSuggestions(data.suggestions ?? []);
    else setExperienceSuggestions(data.suggestions ?? []);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!form.firstName || !form.lastName || !form.email || !form.phone) {
      setError('Completa nombre, apellido, correo y teléfono.');
      return;
    }
    if (!isValidEmail) {
      setError('El correo electrónico no tiene un formato válido.');
      return;
    }
    if (cvFile) {
      const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];
      if (!allowedTypes.includes(cvFile.type) || !/\.(pdf|docx)$/i.test(cvFile.name)) {
        setError('El CV debe ser PDF o DOCX.');
        return;
      }
      if (cvFile.size > MAX_CV_BYTES) {
        setError('El CV supera el límite de 25 MB.');
        return;
      }
    }

    try {
      setLoading(true);
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      if (cvFile) body.append('cv', cvFile);

      const response = await fetch(`${API_BASE_URL}/candidates`, {
        method: 'POST',
        body,
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? 'No se pudo crear el candidato.');

      setSuccess('Candidato añadido exitosamente.');
      setForm({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        education: '',
        workExperience: '',
      });
      setCvFile(null);
      setEducationSuggestions([]);
      setExperienceSuggestions([]);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-shell">
      <section className="dashboard-card" aria-labelledby="dashboard-title">
        <h1 id="dashboard-title">Dashboard del reclutador</h1>
        <p>Gestiona nuevas altas de candidatos desde este panel.</p>
        <a className="cta-link" href="#candidate-form">
          Añadir candidato
        </a>
      </section>

      <section className="form-card" id="candidate-form" aria-labelledby="form-title">
        <h2 id="form-title">Alta de candidato</h2>
        <form onSubmit={onSubmit}>
          <div className="grid">
            <label>
              Nombre *
              <input
                value={form.firstName}
                onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
                required
              />
            </label>
            <label>
              Apellido *
              <input
                value={form.lastName}
                onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))}
                required
              />
            </label>
            <label>
              Correo *
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
            </label>
            <label>
              Teléfono *
              <input
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                required
              />
            </label>
            <label className="full-width">
              Dirección
              <input
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              />
            </label>
            <label>
              Educación
              <input
                list="education-options"
                value={form.education}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, education: e.target.value }));
                  void fetchSuggestions('education', e.target.value);
                }}
              />
              <datalist id="education-options">
                {educationSuggestions.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
            </label>
            <label>
              Experiencia laboral
              <input
                list="experience-options"
                value={form.workExperience}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, workExperience: e.target.value }));
                  void fetchSuggestions('experience', e.target.value);
                }}
              />
              <datalist id="experience-options">
                {experienceSuggestions.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
            </label>
            <label className="full-width">
              CV (PDF o DOCX, máximo 25 MB)
              <input
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          {error && (
            <p className="message error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="message success" role="status">
              {success}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar candidato'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default App;
