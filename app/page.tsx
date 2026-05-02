"use client";

import {
  Activity,
  BarChart3,
  BookOpenText,
  CalendarCheck,
  ChevronRight,
  Dumbbell,
  Flame,
  Gauge,
  Home,
  PenLine,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Utensils
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { afirmaciones } from "@/lib/afirmaciones";
import { codigosRealidad } from "@/lib/codigosRealidad";
import { MODO_GUERRA_START_DATE } from "@/lib/config";

type ScreenId =
  | "dashboard"
  | "checkin"
  | "weight"
  | "habits"
  | "meals"
  | "training"
  | "reprogramming"
  | "journal"
  | "review";

type Habit = {
  id: string;
  name: string;
  done: boolean;
};

type Mission = {
  id: string;
  text: string;
  done: boolean;
};

type DayStatus = "En riesgo" | "En progreso" | "Día ganado" | "Día perdido";

type AppState = {
  weightToday: string;
  goalWeight: string;
  fastingStart: string;
  fastingEnd: string;
  trainingDone: boolean;
  energy: number;
  mood: number;
  affirmation: string;
  realityCode: string;
  missions: Mission[];
  habits: Habit[];
  mealNote: string;
  trainingPlan: string;
  reprogrammingScript: string;
  journalEntry: string;
  weeklyWins: string;
  weeklyLesson: string;
};

const storageKey = "modo-guerra-state-v1";
const streakKey = "modo-guerra-streak-v1";
const lastWonDateKey = "modo-guerra-last-won-date-v1";

const defaultState: AppState = {
  weightToday: "218.4",
  goalWeight: "185",
  fastingStart: "20:00",
  fastingEnd: "12:00",
  trainingDone: false,
  energy: 7,
  mood: 7,
  affirmation: "Hoy ejecuto con estructura, no con excusas.",
  realityCode: "El cuerpo obedece al sistema, no al estado de ánimo.",
  missions: [
    { id: "m1", text: "Cumplir proteína objetivo", done: false },
    { id: "m2", text: "Caminata de 45 minutos", done: false },
    { id: "m3", text: "Sin azúcar, sin excusas", done: false }
  ],
  habits: [
    { id: "h1", name: "Agua 3L", done: false },
    { id: "h2", name: "Pasos", done: false },
    { id: "h3", name: "Rutina de sueño", done: false },
    { id: "h4", name: "Reps mentales", done: false }
  ],
  mealNote: "Primera comida: proteína magra, verduras, carbohidratos controlados.",
  trainingPlan: "Día de empuje: press inclinado, remos, hombros, tríceps, caminata inclinada 20 min.",
  reprogrammingScript: "No estoy empezando de cero. Estoy regresando al mando.",
  journalEntry: "",
  weeklyWins: "",
  weeklyLesson: ""
};

const screens: Array<{ id: ScreenId; label: string; icon: typeof Home }> = [
  { id: "dashboard", label: "Inicio", icon: Home },
  { id: "checkin", label: "Día", icon: CalendarCheck },
  { id: "weight", label: "Peso", icon: BarChart3 },
  { id: "habits", label: "Hábitos", icon: ShieldCheck },
  { id: "meals", label: "Comidas", icon: Utensils },
  { id: "training", label: "Entreno", icon: Dumbbell },
  { id: "reprogramming", label: "Mente", icon: Sparkles },
  { id: "journal", label: "Diario", icon: PenLine },
  { id: "review", label: "Revisión", icon: BookOpenText }
];

export default function ModoGuerra() {
  const [state, setState] = useState<AppState>(defaultState);
  const [screen, setScreen] = useState<ScreenId>("dashboard");
  const [mounted, setMounted] = useState(false);
  const [streak, setStreak] = useState(0);
  const [lastWonDate, setLastWonDate] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      setState({ ...defaultState, ...JSON.parse(saved) });
    }
    setStreak(Number(window.localStorage.getItem(streakKey)) || 0);
    setLastWonDate(window.localStorage.getItem(lastWonDateKey) || "");
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    }
  }, [mounted, state]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  const completedMissions = useMemo(() => {
    return state.missions.filter((mission) => mission.done).length;
  }, [state.missions]);

  const update = <K extends keyof AppState>(key: K, value: AppState[K]) => {
    setState((current) => ({ ...current, [key]: value }));
  };

  const missionProgress = useMemo(() => {
    return Math.round((completedMissions / state.missions.length) * 100);
  }, [completedMissions, state.missions.length]);

  const dayStatus = useMemo<DayStatus>(() => {
    if (completedMissions === state.missions.length && state.trainingDone) {
      return "Día ganado";
    }

    if (completedMissions === 0 && !state.trainingDone) {
      return "En riesgo";
    }

    return "En progreso";
  }, [completedMissions, state.missions.length, state.trainingDone]);

  const todayKey = mounted ? getLocalDateKey(new Date()) : "";

  useEffect(() => {
    if (!mounted || dayStatus !== "Día ganado" || !todayKey || lastWonDate === todayKey) {
      return;
    }

    const nextStreak = streak + 1;
    setStreak(nextStreak);
    setLastWonDate(todayKey);
    window.localStorage.setItem(streakKey, String(nextStreak));
    window.localStorage.setItem(lastWonDateKey, todayKey);
  }, [dayStatus, lastWonDate, mounted, streak, todayKey]);

  if (!mounted) {
    return null;
  }

  const today = formatSpanishDate(new Date());
  const modoGuerraDay = getModoGuerraDay(new Date());

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-28 pt-5 text-stone-100">
      <header className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-war-gold/80">Modo Guerra</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-normal text-stone-50">
            {screen === "dashboard" ? `Modo Guerra - Día ${modoGuerraDay}` : activeScreen(screen).title}
          </h1>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-700 bg-iron-850 shadow-glow">
          <Flame className="h-5 w-5 text-war-gold" />
        </div>
      </header>

      {screen === "dashboard" && (
        <Dashboard
          state={state}
          setScreen={setScreen}
          update={update}
          missionProgress={missionProgress}
          completedMissions={completedMissions}
          dayStatus={dayStatus}
          streak={streak}
          today={today}
        />
      )}
      {screen === "checkin" && <DailyCheckin state={state} update={update} />}
      {screen === "weight" && <WeightTracker state={state} update={update} />}
      {screen === "habits" && <Habits state={state} update={update} />}
      {screen === "meals" && <Meals state={state} update={update} />}
      {screen === "training" && <Training state={state} update={update} />}
      {screen === "reprogramming" && <Reprogramming state={state} update={update} />}
      {screen === "journal" && <Journal state={state} update={update} />}
      {screen === "review" && <WeeklyReview state={state} update={update} />}

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md border-t border-white/10 bg-black/80 px-3 pt-2 backdrop-blur-xl">
        <div className="grid grid-cols-5 gap-1">
          {screens.map((item) => {
            const Icon = item.icon;
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                aria-label={item.label}
                title={item.label}
                onClick={() => setScreen(item.id)}
                className={`flex h-14 flex-col items-center justify-center rounded-md text-[10px] transition ${
                  active ? "bg-war-gold text-black" : "text-stone-400 hover:bg-white/5 hover:text-stone-100"
                }`}
              >
                <Icon className="mb-1 h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </main>
  );
}

function Dashboard({
  state,
  update,
  setScreen,
  missionProgress,
  completedMissions,
  dayStatus,
  streak,
  today
}: {
  state: AppState;
  update: <K extends keyof AppState>(key: K, value: AppState[K]) => void;
  setScreen: (screen: ScreenId) => void;
  missionProgress: number;
  completedMissions: number;
  dayStatus: DayStatus;
  streak: number;
  today: string;
}) {
  const dailyDate = new Date();
  const todayIndex = dailyDate.getDate() % afirmaciones.length;
  const afirmacionDelDia = afirmaciones[todayIndex];
  const codigoDelDia = codigosRealidad[dailyDate.getDate() % codigosRealidad.length];

  return (
    <section className="space-y-4">
      <StatusCard status={dayStatus} streak={streak} completedMissions={completedMissions} />

      <div className="rounded-lg border border-white/10 bg-iron-900 p-5 shadow-glow">
        <p className="text-sm text-stone-400">{today}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Metric icon={Gauge} label="Peso" value={`${state.weightToday} lb`} />
          <Metric icon={Timer} label="Ayuno" value={`${state.fastingStart}-${state.fastingEnd}`} />
          <Metric icon={Dumbbell} label="Entreno" value={state.trainingDone ? "Completado" : "Pendiente"} />
          <Metric icon={Target} label="Misiones" value={`${missionProgress}%`} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <LevelCard label="Energía" value={state.energy} onChange={(value) => update("energy", value)} />
        <LevelCard label="Ánimo" value={state.mood} onChange={(value) => update("mood", value)} />
      </div>

      <Panel title="Top 3 Misiones" action={<ChevronRight className="h-4 w-4" />} onClick={() => setScreen("checkin")}>
        <div className="mb-3 rounded-md border border-war-gold/20 bg-war-gold/10 px-3 py-2 text-center">
          <p className="text-base font-semibold text-war-gold">⚔️ {completedMissions}/3 misiones completadas</p>
          <p className="mt-1 text-xs text-stone-400">{missionProgress}% de avance</p>
        </div>
        <div className="space-y-2">
          {state.missions.map((mission) => (
            <ToggleRow
              key={mission.id}
              label={mission.text}
              checked={mission.done}
              onChange={() =>
                update(
                  "missions",
                  state.missions.map((item) => (item.id === mission.id ? { ...item, done: !item.done } : item))
                )
              }
            />
          ))}
        </div>
      </Panel>

      <QuoteCard text={afirmacionDelDia} />
      <LabeledQuoteCard label="Código de Realidad del Día" text={codigoDelDia} emphasized />
    </section>
  );
}

function DailyCheckin({ state, update }: ScreenProps) {
  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <LevelCard label="Energía" value={state.energy} onChange={(value) => update("energy", value)} />
        <LevelCard label="Ánimo" value={state.mood} onChange={(value) => update("mood", value)} />
      </div>
      <Panel title="Misiones">
        <div className="space-y-3">
          {state.missions.map((mission, index) => (
            <input
              key={mission.id}
              value={mission.text}
              onChange={(event) =>
                update(
                  "missions",
                  state.missions.map((item) => (item.id === mission.id ? { ...item, text: event.target.value } : item))
                )
              }
              className="w-full rounded-md border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-war-gold"
              placeholder={`Misión ${index + 1}`}
            />
          ))}
        </div>
      </Panel>
      <TextArea label="Afirmación" value={state.affirmation} onChange={(value) => update("affirmation", value)} />
      <TextArea label="Código de Realidad" value={state.realityCode} onChange={(value) => update("realityCode", value)} />
    </section>
  );
}

function WeightTracker({ state, update }: ScreenProps) {
  const current = Number(state.weightToday) || 0;
  const goal = Number(state.goalWeight) || 0;
  const remaining = Math.max(0, current - goal).toFixed(1);

  return (
    <section className="space-y-4">
      <div className="rounded-lg border border-white/10 bg-iron-900 p-5">
        <p className="text-sm text-stone-400">Distancia al objetivo</p>
        <p className="mt-2 text-4xl font-semibold text-stone-50">{remaining} lb</p>
        <p className="mt-2 text-sm text-stone-500">Sigue la tendencia. Respeta el proceso.</p>
      </div>
      <Field label="Peso de Hoy" value={state.weightToday} onChange={(value) => update("weightToday", value)} suffix="lb" />
      <Field label="Peso Objetivo" value={state.goalWeight} onChange={(value) => update("goalWeight", value)} suffix="lb" />
    </section>
  );
}

function Habits({ state, update }: ScreenProps) {
  return (
    <section className="space-y-4">
      <Panel title="No Negociables">
        <div className="space-y-2">
          {state.habits.map((habit) => (
            <ToggleRow
              key={habit.id}
              label={habit.name}
              checked={habit.done}
              onChange={() =>
                update(
                  "habits",
                  state.habits.map((item) => (item.id === habit.id ? { ...item, done: !item.done } : item))
                )
              }
            />
          ))}
        </div>
      </Panel>
      <button
        onClick={() =>
          update("habits", [...state.habits, { id: crypto.randomUUID(), name: "Nuevo hábito", done: false }])
        }
        className="flex h-12 w-full items-center justify-center gap-2 rounded-md border border-white/10 bg-white/5 text-sm text-stone-200"
      >
        <Plus className="h-4 w-4" />
        Agregar hábito
      </button>
    </section>
  );
}

function Meals({ state, update }: ScreenProps) {
  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Inicio Ayuno" value={state.fastingStart} onChange={(value) => update("fastingStart", value)} />
        <Field label="Fin Ayuno" value={state.fastingEnd} onChange={(value) => update("fastingEnd", value)} />
      </div>
      <TextArea label="Notas de Comidas / Ayuno" value={state.mealNote} onChange={(value) => update("mealNote", value)} />
    </section>
  );
}

function Training({ state, update }: ScreenProps) {
  return (
    <section className="space-y-4">
      <button
        onClick={() => update("trainingDone", !state.trainingDone)}
        className={`flex h-16 w-full items-center justify-center gap-2 rounded-lg border text-sm font-semibold ${
          state.trainingDone
            ? "border-war-green/40 bg-war-green/20 text-war-green"
            : "border-war-red/40 bg-war-red/15 text-stone-100"
        }`}
      >
        <Activity className="h-5 w-5" />
        {state.trainingDone ? "Entreno Completado" : "Entreno Pendiente"}
      </button>
      <TextArea label="Plan de Entreno" value={state.trainingPlan} onChange={(value) => update("trainingPlan", value)} />
    </section>
  );
}

function Reprogramming({ state, update }: ScreenProps) {
  return (
    <section className="space-y-4">
      <LabeledQuoteCard label="Guion Actual" text={state.reprogrammingScript} />
      <TextArea
        label="Reprogramación de Identidad"
        value={state.reprogrammingScript}
        onChange={(value) => update("reprogrammingScript", value)}
      />
    </section>
  );
}

function Journal({ state, update }: ScreenProps) {
  return (
    <section className="space-y-4">
      <TextArea
        label="Diario"
        value={state.journalEntry}
        onChange={(value) => update("journalEntry", value)}
        placeholder="¿Qué ejecuté hoy? ¿Dónde negocié?"
      />
    </section>
  );
}

function WeeklyReview({ state, update }: ScreenProps) {
  return (
    <section className="space-y-4">
      <Panel title="Puntaje Semanal">
        <div className="grid grid-cols-3 gap-2 text-center">
          <Score label="Energía" value={state.energy} />
          <Score label="Ánimo" value={state.mood} />
          <Score label="Hábitos" value={state.habits.filter((habit) => habit.done).length} />
        </div>
      </Panel>
      <TextArea label="Victorias" value={state.weeklyWins} onChange={(value) => update("weeklyWins", value)} />
      <TextArea label="Lección" value={state.weeklyLesson} onChange={(value) => update("weeklyLesson", value)} />
      <button
        onClick={() => {
          update(
            "missions",
            state.missions.map((mission) => ({ ...mission, done: false }))
          );
          update(
            "habits",
            state.habits.map((habit) => ({ ...habit, done: false }))
          );
          update("trainingDone", false);
        }}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-md border border-white/10 bg-white/5 text-sm text-stone-200"
      >
        <RotateCcw className="h-4 w-4" />
        Reiniciar checks del día
      </button>
    </section>
  );
}

type ScreenProps = {
  state: AppState;
  update: <K extends keyof AppState>(key: K, value: AppState[K]) => void;
};

function StatusCard({
  status,
  streak,
  completedMissions
}: {
  status: DayStatus;
  streak: number;
  completedMissions: number;
}) {
  const statusStyle = {
    "En riesgo": "border-war-red/35 bg-war-red/15 text-war-red",
    "En progreso": "border-war-blue/35 bg-war-blue/15 text-war-blue",
    "Día ganado": "border-war-green/35 bg-war-green/15 text-war-green",
    "Día perdido": "border-stone-600 bg-stone-900 text-stone-300"
  }[status];

  return (
    <section className="rounded-lg border border-war-gold/20 bg-iron-900 p-4 shadow-glow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Status del Día</p>
          <p className="mt-2 text-2xl font-semibold text-stone-50">{status}</p>
        </div>
        <span className={`rounded-md border px-3 py-2 text-xs font-semibold ${statusStyle}`}>Racha {streak}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-md bg-black/25 px-3 py-2">
          <p className="text-stone-500">Misiones</p>
          <p className="mt-1 font-semibold text-war-gold">{completedMissions}/3</p>
        </div>
        <div className="rounded-md bg-black/25 px-3 py-2">
          <p className="text-stone-500">Racha actual</p>
          <p className="mt-1 font-semibold text-war-gold">{streak} días</p>
        </div>
      </div>
    </section>
  );
}

function Panel({
  title,
  children,
  action,
  onClick
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <section className="rounded-lg border border-white/10 bg-iron-900 p-4">
      <button
        onClick={onClick}
        className="mb-3 flex w-full items-center justify-between text-left"
        disabled={!onClick}
      >
        <h2 className="text-sm font-semibold text-stone-100">{title}</h2>
        <span className="text-stone-500">{action}</span>
      </button>
      {children}
    </section>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Home; label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-black/25 p-3">
      <Icon className="mb-3 h-4 w-4 text-war-gold" />
      <p className="text-xs text-stone-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-stone-100">{value}</p>
    </div>
  );
}

function LevelCard({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div className="rounded-lg border border-white/10 bg-iron-900 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-stone-100">{label}</p>
        <p className="text-lg font-semibold text-war-gold">{value}</p>
      </div>
      <input
        type="range"
        min="1"
        max="10"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-4 w-full accent-war-gold"
      />
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className="flex min-h-12 w-full items-center justify-between gap-3 rounded-md border border-white/10 bg-black/25 px-3 py-2 text-left"
    >
      <span className={checked ? "text-stone-500 line-through" : "text-sm text-stone-100"}>{label}</span>
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
          checked ? "border-war-gold bg-war-gold text-black" : "border-stone-600"
        }`}
      >
        {checked && <ShieldCheck className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}

function QuoteCard({ text }: { text: string }) {
  return (
    <section className="rounded-lg border border-war-gold/20 bg-war-gold/10 p-4">
      <p className="text-center text-xs uppercase tracking-[0.2em] text-war-gold/80">Afirmación del Día</p>
      <p className="mt-3 text-center text-xl font-semibold leading-snug text-war-gold">{text}</p>
    </section>
  );
}

function LabeledQuoteCard({
  label,
  text,
  emphasized = false
}: {
  label: string;
  text: string;
  emphasized?: boolean;
}) {
  return (
    <section className="rounded-lg border border-war-gold/20 bg-war-gold/10 p-4">
      <p className="text-center text-xs uppercase tracking-[0.2em] text-war-gold/80">{label}</p>
      <p
        className={`mt-3 text-center font-semibold leading-snug ${
          emphasized ? "text-xl text-war-gold" : "text-lg text-stone-50"
        }`}
      >
        {text}
      </p>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  suffix
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
}) {
  return (
    <label className="block rounded-lg border border-white/10 bg-iron-900 p-4">
      <span className="text-xs uppercase tracking-[0.2em] text-stone-500">{label}</span>
      <div className="mt-3 flex items-center gap-2">
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-2xl font-semibold text-stone-50 outline-none"
        />
        {suffix && <span className="text-sm text-stone-500">{suffix}</span>}
      </div>
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block rounded-lg border border-white/10 bg-iron-900 p-4">
      <span className="text-xs uppercase tracking-[0.2em] text-stone-500">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={6}
        className="mt-3 w-full resize-none rounded-md border border-white/10 bg-black/25 p-3 text-sm leading-6 text-stone-100 outline-none placeholder:text-stone-600 focus:border-war-gold"
      />
    </label>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-black/25 p-3">
      <p className="text-xl font-semibold text-stone-50">{value}</p>
      <p className="mt-1 text-xs text-stone-500">{label}</p>
    </div>
  );
}

function activeScreen(screen: ScreenId) {
  return {
    dashboard: { title: "Inicio" },
    checkin: { title: "Check-in Diario" },
    weight: { title: "Seguimiento de Peso" },
    habits: { title: "Hábitos" },
    meals: { title: "Comidas / Ayuno" },
    training: { title: "Entreno" },
    reprogramming: { title: "Reprogramación" },
    journal: { title: "Diario" },
    review: { title: "Revisión Semanal" }
  }[screen];
}

function formatSpanishDate(date: Date) {
  return new Intl.DateTimeFormat("es", {
    weekday: "long",
    month: "short",
    day: "numeric"
  }).format(date);
}

function getLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getModoGuerraDay(date: Date) {
  const startDate = new Date(`${MODO_GUERRA_START_DATE}T00:00:00`);
  const currentDate = new Date(`${getLocalDateKey(date)}T00:00:00`);
  const millisecondsPerDay = 24 * 60 * 60 * 1000;

  return Math.max(1, Math.floor((currentDate.getTime() - startDate.getTime()) / millisecondsPerDay) + 1);
}
