import React, { useEffect, useMemo, useState } from "react";

const DRAFT_STORAGE_KEY = "u-planmed-draft";
const MAX_PLANTS = 5;

const choices = {
  yesNo: ["Sí", "No"],
  sex: ["Mujer", "Hombre", "Otro", "Prefiere no responder"],
  education: [
    "Ninguno",
    "Primaria incompleta",
    "Primaria completa",
    "Secundaria incompleta",
    "Secundaria completa",
    "Técnico o tecnológico",
    "Universitario o posgrado",
  ],
  zone: ["Urbana", "Rural"],
  ethnicity: [
    "Indígena",
    "Afrodescendiente",
    "Raizal o palenquero",
    "Campesino",
    "Mestizo",
    "Ninguno",
    "Otro",
  ],
  householdCare: [
    "El participante",
    "Otro familiar",
    "Un curandero, sobandero o partera del lugar",
    "Otra persona",
  ],
  frequency: [
    "Todos los días",
    "Varias veces por semana",
    "Una vez por semana",
    "Una vez al mes o menos",
    "Solo cuando hay una dolencia",
  ],
  lastUse: [
    "En los últimos 7 días",
    "Entre 8 y 30 días",
    "Entre 1 y 6 meses",
    "Entre 7 y 12 meses",
  ],
  plantState: ["F = fresca", "S = seca", "A = ambas"],
  plantPart: [
    "1 = hoja",
    "2 = flor",
    "3 = tallo",
    "4 = raíz, rizoma o bulbo",
    "5 = fruto",
    "6 = semilla",
    "7 = corteza",
    "8 = resina, látex o savia",
    "9 = planta completa",
    "10 = otra",
  ],
  provenance: [
    "1 = huerto o jardín propio",
    "2 = monte o campo",
    "3 = mercado o tienda",
    "4 = familiar o vecino",
    "5 = otra",
  ],
  ailment: [
    "1 = digestiva",
    "2 = respiratoria",
    "3 = dolor o inflamación",
    "4 = piel o heridas",
    "5 = genitourinaria",
    "6 = salud de la mujer (menstruación, embarazo, posparto)",
    "7 = nerviosa o emocional",
    "8 = cardiovascular o metabólica",
    "9 = fiebre o infecciones",
    "10 = afecciones de filiación cultural (p. ej., susto, mal de ojo, aire)",
    "11 = otra",
  ],
  purpose: [
    "1 = prevenir",
    "2 = curar",
    "3 = aliviar síntomas",
    "4 = complementar el tratamiento médico convencional",
    "5 = fines culturales o espirituales",
    "6 = otra",
  ],
  preparation: [
    "1 = infusión",
    "2 = decocción (cocimiento)",
    "3 = maceración en agua",
    "4 = maceración en alcohol (tintura)",
    "5 = jugo o triturado",
    "6 = cataplasma o emplasto",
    "7 = polvo",
    "8 = aceite, pomada o ungüento",
    "9 = uso directo en fresco",
    "10 = vapor",
    "11 = jarabe o con miel",
    "12 = agregada a los alimentos",
    "13 = sahumerio o quema",
    "14 = otra",
  ],
  mixture: ["S = sola", "M = mezclada"],
  route: [
    "1 = bebida",
    "2 = masticada o ingerida",
    "3 = aplicación sobre la piel",
    "4 = baño o lavado",
    "5 = inhalación",
    "6 = gárgaras o enjuague",
    "7 = gotas",
    "8 = otra",
  ],
  duration: [
    "1 = una sola vez",
    "2 = de 2 a 3 días",
    "3 = de 4 a 7 días",
    "4 = de 8 a 15 días",
    "5 = más de 15 días",
    "6 = hasta que desaparece la molestia",
    "7 = de forma continua",
  ],
  learnedFrom: [
    "Madre",
    "Padre",
    "Abuelos",
    "Otros familiares",
    "Vecinos o la comunidad",
    "Curandero, sobandero o partera",
    "Escuela, libros o medios",
    "Personal de salud",
    "Otro",
  ],
  learningMethod: [
    "Observando",
    "Acompañando a recolectar o preparar",
    "Con instrucciones habladas",
    "Por práctica propia",
    "Por escrito (cuaderno, libro)",
    "Otra",
  ],
  taughtTo: [
    "Hijos",
    "Nietos",
    "Otros familiares",
    "Vecinos o amigos",
    "Estudiantes o grupos comunitarios",
    "Otros",
  ],
  difficulties: [
    "Falta de interés de los jóvenes",
    "Pérdida de las personas mayores que lo poseen",
    "Escasez de las plantas o de los espacios para cultivarlas",
    "Preferencia por la medicina convencional",
    "Falta de tiempo",
    "Otra",
    "Ninguna",
  ],
  willingness: ["Sí", "No", "Tal vez"],
  outlook: ["1 = Nada", "2 = Poco", "3 = Algo", "4 = Bastante", "5 = Mucho"],
};

const metadata = [
  { id: "codigo", label: "Código del cuestionario", type: "text", placeholder: "(nombre)" },
  { id: "fecha", label: "Fecha", type: "date" },
  { id: "encuestador", label: "Encuestador", type: "text" },
  { id: "municipio", label: "Departamento / municipio", type: "text" },
  { id: "comunidad", label: "Vereda / barrio / comunidad", type: "text" },
  { id: "horaInicio", label: "Hora de inicio", type: "time" },
  { id: "horaFin", label: "Hora de finalización", type: "time", readOnly: true, hint: "Se completa al finalizar la encuesta." },
];

const questions = {
  A: [
    { id: "A1", label: "¿Cuántos años cumplidos tiene?", type: "number", unit: "años", min: 0 },
    { id: "A2", label: "Sexo registrado o con el que se identifica", type: "radio", options: choices.sex },
    { id: "A3", label: "¿Cuál es el nivel de escolaridad más alto que alcanzó?", type: "radio", options: choices.education },
    { id: "A4", label: "¿A qué se dedica principalmente?", type: "text" },
    { id: "A5", label: "Zona de residencia", type: "radio", options: choices.zone },
    { id: "A5b", label: "Vereda / barrio", type: "text" },
    { id: "A6", label: "¿Cuánto tiempo lleva viviendo en este lugar?", type: "number", unit: "años", min: 0 },
    { id: "A7", label: "¿Se reconoce como perteneciente a algún grupo étnico o cultural?", type: "checkbox", options: choices.ethnicity },
    { id: "A7b", label: "Si respondió «Otro», ¿cuál?", type: "text", when: { id: "A7", value: "Otro" } },
    { id: "A8", label: "¿Quién se encarga principalmente del cuidado de la salud en su hogar?", type: "radio", options: choices.householdCare },
    { id: "A8b", label: "¿Quién?", type: "text", placeholder: "(nombre)", required: true, when: { id: "A8", except: "El participante" } },
    { id: "A9", label: "¿Cuántas personas viven en su hogar, incluido usted?", type: "number", unit: "personas", min: 1 },
  ],
  B: [
    { id: "B1", label: "En los últimos 12 meses, ¿usted o alguien de su hogar utilizó plantas medicinales para cuidar la salud?", type: "radio", options: choices.yesNo, required: true, hint: "Si responde «No», continúe en la sección G." },
    { id: "B2", label: "¿Con qué frecuencia las utiliza habitualmente?", type: "radio", options: choices.frequency, when: { id: "B1", value: "Sí" } },
    { id: "B3", label: "¿Hace cuánto tiempo las utilizó por última vez?", type: "radio", options: choices.lastUse, when: { id: "B1", value: "Sí" } },
  ],
  G: [
    { id: "G1", label: "¿De quién aprendió a usar las plantas medicinales?", type: "checkbox", options: choices.learnedFrom, hint: "Marque todas las opciones que mencione." },
    { id: "G1b", label: "Si respondió «Otro», especifique", type: "text", when: { id: "G1", value: "Otro" } },
    { id: "G2", label: "¿A qué edad empezó a usarlas?", type: "number", min: 0, unit: "años" },
    { id: "G3", label: "¿Cómo aprendió?", type: "checkbox", options: choices.learningMethod, hint: "Marque todas las opciones que mencione." },
    { id: "G3b", label: "Si respondió «Otra», especifique", type: "text", when: { id: "G3", value: "Otra" } },
    { id: "G4", label: "¿Ha enseñado usted a otras personas a usar plantas medicinales?", type: "radio", options: choices.yesNo, hint: "Si responde «No», continúe en G6." },
    { id: "G5", label: "¿A quiénes les ha enseñado?", type: "checkbox", options: choices.taughtTo, when: { id: "G4", value: "Sí" }, hint: "Marque todas las opciones que mencione." },
    { id: "G6", label: "¿Qué tanto cree que las nuevas generaciones seguirán usando estos conocimientos?", type: "radio", options: choices.outlook },
    { id: "G7", label: "¿Qué dificultades hay hoy para mantener este conocimiento?", type: "checkbox", options: choices.difficulties, max: 3, hint: "Marque hasta tres opciones." },
    { id: "G7b", label: "Si respondió «Otra», especifique", type: "text", when: { id: "G7", value: "Otra" } },
    { id: "G8", label: "¿Le gustaría participar en actividades de la comunidad o de la escuela para compartir o conservar este conocimiento?", type: "radio", options: choices.willingness },
  ],
};

const plantQuestions = {
  C: [
    { id: "nombre", label: "C1. Nombre común", type: "text" },
    { id: "nombreLocal", label: "C2. Otro nombre o nombre en lengua local", type: "text" },
    { id: "estado", label: "C3. Estado", type: "radio", options: choices.plantState },
    { id: "parte", label: "C4. Parte utilizada", type: "select", options: choices.plantPart },
    { id: "parteOtra", label: "Especifique la parte utilizada", type: "text", when: { id: "parte", value: "10 = otra" } },
    { id: "procedencia", label: "C5. Procedencia", type: "select", options: choices.provenance },
    { id: "procedenciaOtra", label: "Especifique la procedencia", type: "text", when: { id: "procedencia", value: "5 = otra" } },
  ],
  D: [
    { id: "dolencia", label: "D1. Dolencia o motivo de uso (con sus palabras)", type: "text" },
    { id: "categoria", label: "D2. Categoría", type: "select", options: choices.ailment },
    { id: "categoriaOtra", label: "Especifique la categoría", type: "text", when: { id: "categoria", value: "11 = otra" } },
    { id: "finalidad", label: "D3. Finalidad", type: "select", options: choices.purpose },
    { id: "finalidadOtra", label: "Especifique la finalidad", type: "text", when: { id: "finalidad", value: "6 = otra" } },
  ],
  E: [
    { id: "preparacion", label: "E1. Forma de preparación", type: "select", options: choices.preparation },
    { id: "preparacionOtra", label: "Especifique la preparación", type: "text", when: { id: "preparacion", value: "14 = otra" } },
    { id: "mezcla", label: "E2. ¿La usa sola o mezclada?", type: "radio", options: choices.mixture },
    { id: "ingredientes", label: "Si es mezclada, ¿con qué otras plantas o ingredientes?", type: "text", when: { id: "mezcla", value: "M = mezclada" } },
  ],
  F: [
    { id: "via", label: "F1. Vía o forma de administración", type: "select", options: choices.route },
    { id: "viaOtra", label: "Especifique la vía", type: "text", when: { id: "via", value: "8 = otra" } },
    { id: "cantidad", label: "F2. Cantidad por toma (medida casera)", type: "text", hint: "Por ejemplo: una taza, una cucharada o un puñado." },
    { id: "tomas", label: "F3. Número de tomas o aplicaciones al día", type: "text" },
    { id: "duracion", label: "F4. Duración del uso", type: "select", options: choices.duration },
  ],
};

const sections = [
  { id: "intro", eyebrow: "Antes de empezar", title: "Encuesta U-PlanMed", short: "Inicio", icon: "✳" },
  { id: "A", eyebrow: "Sección A", title: "Caracterización del participante", short: "Participante", icon: "01" },
  { id: "B", eyebrow: "Sección B", title: "Frecuencia de uso", short: "Frecuencia", icon: "02" },
  { id: "C", eyebrow: "Sección C", title: "Especies vegetales utilizadas", short: "Plantas", icon: "03" },
  { id: "D", eyebrow: "Sección D", title: "Dolencias tratadas y finalidad de uso", short: "Dolencias", icon: "04" },
  { id: "E", eyebrow: "Sección E", title: "Formas de preparación", short: "Preparación", icon: "05" },
  { id: "F", eyebrow: "Sección F", title: "Administración, dosis y duración", short: "Administración", icon: "06" },
  { id: "G", eyebrow: "Sección G", title: "Transmisión del conocimiento tradicional", short: "Conocimiento", icon: "07" },
];

const plantInstructions = {
  C: "¿Qué plantas usa o ha usado en los últimos 12 meses para cuidar su salud? Registre de una a cinco plantas, una por fila. El número de plantas de esta sección se utilizará también en las secciones D, E y F.",
  D: "Para cada planta de la sección C pregunte: «¿Para qué la usa?». Anote primero la dolencia con las palabras del participante y después asigne la categoría.",
  E: "Para cada planta pregunte: «¿Cómo la prepara?» y «¿La usa sola o mezclada con otras?»",
  F: "Para cada planta pregunte cómo se le da o aplica al enfermo, cuánto, cuántas veces al día y por cuánto tiempo.",
};

const codeNotes = {
  C: [
    ["C3. Estado", "F = fresca · S = seca · A = ambas"],
    ["C4. Parte utilizada", "1 hoja · 2 flor · 3 tallo · 4 raíz, rizoma o bulbo · 5 fruto · 6 semilla · 7 corteza · 8 resina, látex o savia · 9 planta completa · 10 otra (especifique)"],
    ["C5. Procedencia", "1 huerto o jardín propio · 2 monte o campo · 3 mercado o tienda · 4 familiar o vecino · 5 otra (especifique)"],
  ],
  D: [
    ["D2. Categoría", "1 digestiva · 2 respiratoria · 3 dolor o inflamación · 4 piel o heridas · 5 genitourinaria · 6 salud de la mujer · 7 nerviosa o emocional · 8 cardiovascular o metabólica · 9 fiebre o infecciones · 10 filiación cultural · 11 otra"],
    ["D3. Finalidad", "1 prevenir · 2 curar · 3 aliviar síntomas · 4 complementar tratamiento médico · 5 fines culturales o espirituales · 6 otra"],
  ],
  E: [
    ["E1. Preparación", "1 infusión · 2 decocción · 3 maceración en agua · 4 maceración en alcohol · 5 jugo o triturado · 6 cataplasma · 7 polvo · 8 aceite o ungüento · 9 uso directo en fresco · 10 vapor · 11 jarabe o miel · 12 agregada a alimentos · 13 sahumerio · 14 otra"],
  ],
  F: [
    ["F1. Vía", "1 bebida · 2 masticada o ingerida · 3 aplicación sobre la piel · 4 baño o lavado · 5 inhalación · 6 gárgaras o enjuague · 7 gotas · 8 otra"],
    ["F2. Cantidad", "Anote la medida casera referida (p. ej., una taza, una cucharada o un puñado)."],
    ["F4. Duración", "1 una sola vez · 2 de 2 a 3 días · 3 de 4 a 7 días · 4 de 8 a 15 días · 5 más de 15 días · 6 hasta que desaparece la molestia · 7 de forma continua"],
  ],
};

function todayAsLocalDate() {
  const today = new Date();
  return new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

function createInitialValues() {
  return {
    fecha: todayAsLocalDate(),
    plantas: [{}],
  };
}

function loadDraft() {
  const initialValues = createInitialValues();
  try {
    const savedDraft = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!savedDraft) return { values: initialValues, activeSection: "intro" };

    const parsedDraft = JSON.parse(savedDraft);
    if (!parsedDraft?.values || typeof parsedDraft.values !== "object") {
      throw new Error("El borrador guardado no tiene el formato esperado.");
    }

    const savedPlants = Array.isArray(parsedDraft.values.plantas)
      ? parsedDraft.values.plantas.slice(0, MAX_PLANTS)
      : initialValues.plantas;
    return {
      values: {
        ...initialValues,
        ...parsedDraft.values,
        plantas: savedPlants.length ? savedPlants : initialValues.plantas,
      },
      activeSection: sections.some((section) => section.id === parsedDraft.activeSection)
        ? parsedDraft.activeSection
        : "intro",
    };
  } catch (error) {
    console.error("No se pudo recuperar el borrador guardado.", error);
    return { values: initialValues, activeSection: "intro" };
  }
}

function localTimeNow() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function getValue(values, id) {
  const value = values[id];
  return Array.isArray(value) ? value : value ?? "";
}

function exportValue(value) {
  return Array.isArray(value) ? value.join("; ") : value ?? "";
}

function isVisible(question, values) {
  if (!question.when) return true;
  const current = getValue(values, question.when.id);
  if ("except" in question.when) {
    return current !== "" && current !== question.when.except;
  }
  return Array.isArray(current)
    ? current.includes(question.when.value)
    : current === question.when.value;
}

function Field({ question, value, onChange, error }) {
  const [limitError, setLimitError] = useState("");
  const inputId = `field-${question.id}`;
  const displayedError = error || limitError;
  const describedBy = [
    question.hint ? `${inputId}-hint` : null,
    displayedError ? `${inputId}-error` : null,
  ].filter(Boolean).join(" ");

  function renderControl() {
    if (question.type === "radio" || question.type === "checkbox") {
      return (
        <div className={`choice-list ${question.type === "radio" ? "choice-list--radio" : ""}`}>
          {question.options.map((option, index) => {
            const checked = question.type === "checkbox"
              ? Array.isArray(value) && value.includes(option)
              : value === option;
            return (
              <label className={`choice ${checked ? "choice--selected" : ""}`} htmlFor={`${inputId}-${index}`} key={option}>
                <input
                  checked={checked}
                  id={`${inputId}-${index}`}
                  name={question.id}
                  onChange={() => {
                    if (question.type === "radio") {
                      onChange(option);
                      return;
                    }
                    const selected = Array.isArray(value) ? value : [];
                    let next = selected.includes(option)
                      ? selected.filter((item) => item !== option)
                      : [...selected, option];

                    if (question.max && next.length > question.max) {
                      setLimitError(`Puede marcar hasta ${question.max} opciones.`);
                      return;
                    }
                    setLimitError("");
                    if (option === "Ninguna" && !selected.includes(option)) {
                      next = ["Ninguna"];
                    } else if (option !== "Ninguna") {
                      next = next.filter((item) => item !== "Ninguna");
                    }
                    onChange(next);
                  }}
                  type={question.type}
                  value={option}
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
      );
    }

    if (question.type === "select") {
      return (
        <select
          aria-describedby={describedBy || undefined}
          aria-invalid={Boolean(displayedError)}
          id={inputId}
          name={question.id}
          onChange={(event) => onChange(event.target.value)}
          value={value || ""}
        >
          <option value="">Selecciona una opción</option>
          {question.options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      );
    }

    const shared = {
      "aria-describedby": describedBy || undefined,
      "aria-invalid": Boolean(displayedError),
      id: inputId,
      min: question.min,
      name: question.id,
      onChange: (event) => onChange(event.target.value),
      placeholder: question.placeholder,
      readOnly: question.readOnly,
      type: question.type,
      value: value || "",
    };

    return question.type === "textarea"
      ? <textarea {...shared} rows={4} />
      : <input {...shared} />;
  }

  return (
    <div className={`field ${question.type === "radio" || question.type === "checkbox" ? "field--choices" : ""} ${displayedError ? "field--error" : ""}`}>
      <label className="field-label" htmlFor={question.type === "radio" || question.type === "checkbox" ? undefined : inputId}>
        {question.label}
        {question.required && <span className="required-mark"> *</span>}
      </label>
      {question.hint && <p className="field-hint" id={`${inputId}-hint`}>{question.hint}</p>}
      {renderControl()}
      {question.unit && <span className="field-unit">{question.unit}</span>}
      {displayedError && <p className="field-error" id={`${inputId}-error`}>{displayedError}</p>}
    </div>
  );
}

function BotanicalMark() {
  return (
    <svg aria-hidden="true" className="brand-mark" fill="none" viewBox="0 0 42 42">
      <path d="M21 34V17m0 8c0-7-5-11-13-11 0 8 4 13 13 13Zm0-7c0-7 5-11 13-11 0 8-4 13-13 13Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
      <path d="M14 34h14" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

function App() {
  const [initialDraft] = useState(loadDraft);
  const [values, setValues] = useState(initialDraft.values);
  const [activeSection, setActiveSection] = useState(initialDraft.activeSection);
  const [consentError, setConsentError] = useState("");
  const [frequencyError, setFrequencyError] = useState("");
  const [whoError, setWhoError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ values, activeSection }),
      );
    } catch (error) {
      console.error("No se pudo guardar el borrador de la encuesta.", error);
    }
  }, [activeSection, values]);

  const visibleSections = useMemo(() => (
    values.B1 === "No"
      ? sections.filter((section) => !["C", "D", "E", "F"].includes(section.id))
      : sections
  ), [values.B1]);
  const activeIndex = visibleSections.findIndex((section) => section.id === activeSection);
  const active = visibleSections[Math.max(activeIndex, 0)];
  const progress = visibleSections.length > 1
    ? Math.round((Math.max(activeIndex, 0) / (visibleSections.length - 1)) * 100)
    : 0;

  useEffect(() => {
    if (!visibleSections.some((section) => section.id === activeSection)) {
      setActiveSection("G");
    }
  }, [activeSection, visibleSections]);

  function changeValue(id, value) {
    setValues((current) => ({ ...current, [id]: value }));
    setSaveMessage("");
    if (id === "consentimiento") setConsentError("");
    if (id === "B1") setFrequencyError("");
    if (id === "A8" || id === "A8b") setWhoError("");
  }

  function addPlant() {
    setValues((current) => (
      current.plantas.length >= MAX_PLANTS
        ? current
        : { ...current, plantas: [...current.plantas, {}] }
    ));
    setSaveMessage("");
  }

  function changePlantValue(plantIndex, id, value) {
    setValues((current) => {
      const plantas = [...current.plantas];
      plantas[plantIndex] = { ...plantas[plantIndex], [id]: value };
      return { ...current, plantas };
    });
    setSaveMessage("");
  }

  function navigateTo(sectionId) {
    if (activeSection === "intro" && values.consentimiento !== "Sí") {
      setConsentError("Para continuar, confirme su participación voluntaria. Si no desea participar, puede cerrar esta página.");
      return;
    }
    const targetIndex = visibleSections.findIndex((section) => section.id === sectionId);
    if (targetIndex > activeIndex + 1) return;
    if (activeSection === "B" && targetIndex > activeIndex && !values.B1) {
      setFrequencyError("Seleccione «Sí» o «No» para continuar.");
      return;
    }
    if (
      activeSection === "A"
      && targetIndex > activeIndex
      && values.A8
      && values.A8 !== "El participante"
      && !values.A8b?.trim()
    ) {
      setWhoError("Indique el nombre de la persona.");
      return;
    }
    setConsentError("");
    setFrequencyError("");
    setSaveMessage("");
    setActiveSection(sectionId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderQuestion(question, value, update, key = question.id) {
    if (!isVisible(question, values)) return null;
    return (
      <Field
        error={question.id === "A8b"
          ? whoError
          : question.required && !values[question.id]
            ? activeSection === "intro"
              ? "Seleccione una opción para continuar."
              : activeSection === "B"
                ? frequencyError
                : ""
            : ""}
        key={key}
        onChange={update}
        question={question}
        value={value}
      />
    );
  }

  function renderQuestionList(list) {
    return list.map((question) => renderQuestion(
      question,
      getValue(values, question.id),
      (value) => changeValue(question.id, value),
    ));
  }

  function renderPlantSection(sectionId) {
    return (
      <>
        <p className="section-lead">{plantInstructions[sectionId]}</p>
        <div className="plant-grid">
          {values.plantas.map((plant, index) => (
            <article className="plant-card" key={`plant-${index + 1}`}>
              <div className="plant-card__head">
                <span className="plant-card__number">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>Planta {index + 1}</h3>
                  {sectionId === "C" && <p>Un registro por cada planta utilizada</p>}
                  {sectionId !== "C" && <p>Registro enlazado con la planta {index + 1}</p>}
                </div>
              </div>
              <div className="plant-card__fields">
                {plantQuestions[sectionId].map((question) => {
                  const key = `${sectionId}${index + 1}_${question.id}`;
                  const conditionId = question.when
                    ? `${sectionId}${index + 1}_${question.when.id}`
                    : null;
                  const plantQuestion = conditionId
                    ? { ...question, when: { id: conditionId, value: question.when.value } }
                    : question;
                  const questionValues = conditionId
                    ? { ...values, [conditionId]: plant[question.when.id] }
                    : values;
                  if (!isVisible(plantQuestion, questionValues)) return null;
                  return (
                    <Field
                      key={key}
                      onChange={(value) => changePlantValue(index, question.id, value)}
                      question={{ ...question, id: key }}
                      value={getValue(plant, question.id)}
                    />
                  );
                })}
              </div>
            </article>
          ))}
        </div>
        {sectionId === "C" && values.plantas.length < MAX_PLANTS && (
          <button className="button button--back button--add-plant" onClick={addPlant} type="button">
            + Añadir otra
          </button>
        )}
        <div className="code-notes">
          {codeNotes[sectionId].map(([title, detail]) => (
            <div className="code-note" key={title}>
              <strong>{title}</strong>
              <p>{detail}</p>
            </div>
          ))}
        </div>
      </>
    );
  }

  async function saveResponse() {
    if (values.consentimiento !== "Sí") {
      setConsentError("No es posible guardar la respuesta sin consentimiento informado.");
      setActiveSection("intro");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsExporting(true);
    setSaveMessage("");
    const finalValues = { ...values, horaFin: localTimeNow() };
    setValues(finalValues);
    try {
      const columns = [
        ...metadata.map((question) => [question.label, finalValues[question.id] || ""]),
        ["¿Acepta participar voluntariamente?", finalValues.consentimiento || ""],
        ...questions.A.map((question) => [
          question.label,
          isVisible(question, finalValues) ? exportValue(finalValues[question.id]) : "",
        ]),
        ...questions.B.map((question) => [
          question.label,
          isVisible(question, finalValues) ? exportValue(finalValues[question.id]) : "",
        ]),
      ];
      ["C", "D", "E", "F"].forEach((sectionId) => {
        for (let index = 0; index < MAX_PLANTS; index += 1) {
          const plant = finalValues.plantas[index] || {};
          plantQuestions[sectionId].forEach((question) => {
            const plantValues = question.when
              ? { ...finalValues, [`${sectionId}${index + 1}_${question.when.id}`]: plant[question.when.id] }
              : finalValues;
            columns.push([
              `Planta ${index + 1} · ${question.label}`,
              finalValues.B1 === "Sí" && isVisible(
                question.when
                  ? { ...question, when: { id: `${sectionId}${index + 1}_${question.when.id}`, value: question.when.value } }
                  : question,
                plantValues,
              )
                ? exportValue(plant[question.id])
                : "",
            ]);
          });
        }
      });
      columns.push(...questions.G.map((question) => [
        question.label,
        isVisible(question, finalValues) ? exportValue(finalValues[question.id]) : "",
      ]));
      columns.push(["Observaciones del encuestador", finalValues.observaciones || ""]);

      const response = await fetch("/api/respuestas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consentimiento: finalValues.consentimiento, columns }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "No se pudo guardar la respuesta. Inténtelo de nuevo.");
      }

      setValues(createInitialValues());
      setActiveSection("intro");
      setSaveError(false);
      setSaveMessage("Respuesta guardada. Puede iniciar una nueva encuesta.");
    } catch (error) {
      console.error("No fue posible guardar la respuesta.", error);
      setSaveError(true);
      setSaveMessage(error instanceof Error
        ? error.message
        : "No se pudo guardar la respuesta. Inténtelo de nuevo.");
    } finally {
      setIsExporting(false);
    }
  }

  function renderContent() {
    if (active.id === "intro") {
      return (
        <>
          <div className="intro-banner">
            <div className="intro-banner__art"><BotanicalMark /></div>
            <div>
              <p className="eyebrow">U-PlanMed · Instrumento adaptado</p>
              <h1>Encuesta sobre el uso de plantas medicinales</h1>
              <p className="intro-banner__copy">Estudio sobre prácticas de uso y transmisión del conocimiento tradicional en la comunidad.</p>
            </div>
            <div className="intro-meta">
              <span>34 preguntas</span><span>~20 min</span><span>Hasta 5 plantas</span>
            </div>
          </div>
          <section className="form-panel">
            <div className="panel-title">
              <span className="panel-kicker">01 / Identificación</span>
              <h2>Datos de la entrevista</h2>
              <p>Información para identificar y contextualizar esta encuesta.</p>
            </div>
            <div className="field-grid field-grid--metadata">
              {metadata.map((question) => (
                <Field
                  key={question.id}
                  onChange={(value) => changeValue(question.id, value)}
                  question={question}
                  value={getValue(values, question.id)}
                />
              ))}
            </div>
          </section>
          <section className="form-panel">
            <div className="panel-title">
              <span className="panel-kicker">02 / Su participación</span>
              <h2>Consentimiento informado</h2>
            </div>
            <div className="consent-copy">
              <p>Esta encuesta hace parte de un estudio sobre el uso de plantas medicinales y la forma como se transmite ese conocimiento en su comunidad. Su participación es voluntaria y puede retirarse en cualquier momento, sin ninguna consecuencia. Sus respuestas serán confidenciales, se analizarán de forma agrupada y no se publicará su nombre.</p>
              <p>Los conocimientos sobre las plantas medicinales se transmiten en las familias y comunidades. La información se utilizará reconociendo su origen y los resultados se compartirán con la comunidad.</p>
              <p>El estudio cuenta con aval del comité de ética [N.º de acta por definir]. La entrevista dura alrededor de 20 minutos.</p>
            </div>
            <Field
              error={consentError}
              onChange={(value) => changeValue("consentimiento", value)}
              question={{ id: "consentimiento", label: "¿Acepta participar voluntariamente?", type: "radio", options: choices.yesNo, required: true }}
              value={getValue(values, "consentimiento")}
            />
            {consentError && <p className="consent-error" role="alert">{consentError}</p>}
          </section>
          <details className="instructions">
            <summary><span>Antes de comenzar</span><span className="summary-hint">Instrucciones para el encuestador</span></summary>
            <ul>
              <li>Lea cada pregunta en voz alta y marque la opción que corresponda con las palabras del participante. No sugiera respuestas.</li>
              <li>En las preguntas de opción múltiple marque todas las opciones que mencione. Cuando elija «otra», escriba la respuesta.</li>
              <li>Registre entre una y cinco plantas en la sección C. Las secciones D, E y F mostrarán el mismo número de registros, vinculados por planta.</li>
              <li>Si es posible, solicite ver la planta o una muestra y tome una fotografía. El investigador asignará después el código para la identificación botánica.</li>
              <li>Escriba los nombres de las plantas tal como los dice el participante, sin corregirlos.</li>
            </ul>
          </details>
        </>
      );
    }

    if (active.id === "A") {
      return <section className="form-panel">{renderQuestionList(questions.A)}</section>;
    }

    if (active.id === "B") {
      return (
        <section className="form-panel">
          {renderQuestionList(questions.B)}
          {values.B1 === "No" && (
            <div className="skip-note"><span>↳</span><p>Si respondió «No», omita las secciones C–F y continúe en la sección G.</p></div>
          )}
        </section>
      );
    }

    if (["C", "D", "E", "F"].includes(active.id)) {
      return <section className="form-panel">{renderPlantSection(active.id)}</section>;
    }

    return (
      <>
        <div className="all-participants"><span>◌</span> Esta sección se aplica a todas las personas, incluso si respondieron «No» en B1.</div>
        <section className="form-panel">{renderQuestionList(questions.G)}</section>
        <section className="closing-panel">
          <span className="closing-panel__ornament">✳</span>
          <p>Gracias por participar en la encuesta.</p>
          <h2>Revise la información y seleccione «Finalizar encuesta» para guardar la respuesta.</h2>
          <Field
            onChange={(value) => changeValue("observaciones", value)}
            question={{ id: "observaciones", label: "Observaciones del encuestador", type: "textarea" }}
            value={getValue(values, "observaciones")}
          />
        </section>
      </>
    );
  }

  const canGoBack = activeIndex > 0;
  const isLast = active.id === "G";

  return (
    <div className="app-shell">
      <header className="topbar">
        <a aria-label="U-PlanMed, inicio" className="brand" href="#" onClick={(event) => { event.preventDefault(); setActiveSection("intro"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          <BotanicalMark />
          <span><strong>U-PlanMed</strong><small>Encuesta comunitaria</small></span>
        </a>
      </header>

      <div className="app-layout">
        <aside className="sidebar">
          <div className="sidebar__intro">
            <span className="eyebrow">ENCUESTA</span>
            <p>Uso de plantas medicinales y transmisión del conocimiento tradicional.</p>
          </div>
          <nav aria-label="Secciones de la encuesta" className="section-nav">
            {visibleSections.map((section, index) => {
              const isActive = section.id === active.id;
              const isComplete = index < activeIndex;
              return (
                <button
                  aria-current={isActive ? "step" : undefined}
                  className={`nav-item ${isActive ? "nav-item--active" : ""} ${isComplete ? "nav-item--complete" : ""}`}
                  disabled={index > activeIndex + 1}
                  key={section.id}
                  onClick={() => navigateTo(section.id)}
                  type="button"
                >
                  <span className="nav-item__icon">{isComplete ? "✓" : section.icon}</span>
                  <span className="nav-item__text"><span>{section.eyebrow}</span><strong>{section.short}</strong></span>
                  {isActive && <span className="nav-item__marker" />}
                </button>
              );
            })}
          </nav>
          <div className="sidebar__footer">
            <span className="sidebar__leaf">✳</span>
            <p>Este formulario recopila datos sobre el uso de plantas medicinales y la transmisión del conocimiento tradicional.</p>
          </div>
        </aside>

        <main className="main-content">
          <div className="progress-card">
            <div className="progress-card__labels">
              <span><strong>{active.eyebrow}</strong><span className="progress-separator">/</span>{active.title}</span>
              <span>{progress}% <span className="progress-muted">completado</span></span>
            </div>
            <div aria-label={`${progress}% completado`} className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <section className="section-heading">
            <div className="section-heading__text">
              <span className="eyebrow">{active.id === "intro" ? "INICIO" : active.eyebrow.toUpperCase()}</span>
              <h2>{active.id === "intro" ? "Encuesta U-PlanMed" : active.title}</h2>
              {active.id !== "intro" && <p>Responda de acuerdo con su experiencia. No hay respuestas correctas o incorrectas.</p>}
            </div>
            {active.id !== "intro" && <span className="section-heading__number">{active.icon}</span>}
          </section>

          <div className="content-stack" key={active.id}>{renderContent()}</div>

          <div className="navigation-bar">
            <button className="button button--back" disabled={!canGoBack} onClick={() => navigateTo(visibleSections[activeIndex - 1]?.id)} type="button">
              <span aria-hidden="true">←</span> Anterior
            </button>
            <span className="navigation-bar__step">{Math.max(activeIndex + 1, 1)} <span>/</span> {visibleSections.length}</span>
            {!isLast ? (
              <button className="button button--primary" onClick={() => navigateTo(visibleSections[activeIndex + 1]?.id)} type="button">
                {active.id === "intro" ? "Comenzar encuesta" : "Continuar"} <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button className="button button--primary" disabled={isExporting} onClick={saveResponse} type="button">
                <span aria-hidden="true">{isExporting ? "…" : "✓"}</span> {isExporting ? "Guardando respuesta…" : "Finalizar encuesta"}
              </button>
            )}
          </div>
          {saveMessage && <p className={`save-message ${saveError ? "save-message--error" : ""}`} role="status">{saveMessage}</p>}
          <footer className="page-footer">
            <span>U-PlanMed adaptado</span>
            <span>Respuestas almacenadas de forma privada</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
