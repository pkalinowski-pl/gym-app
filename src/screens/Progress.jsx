import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ALL_EXERCISES, USERS } from '../data/plan'
import { getExerciseHistory } from '../storage/storage'
import History from './History'

// Dwie miary do wyboru: największy ciężar albo objętość (suma kg × powtórzenia)
const METRICS = {
  maxKg: { label: 'Max ciężar', unit: 'kg' },
  volume: { label: 'Objętość', unit: 'kg' },
}

// "2026-12-19" -> "19.12" (krótko na oś) lub "19.12.2026" (w dymku)
const shortDate = (iso) => iso.slice(8, 10) + '.' + iso.slice(5, 7)
const fullDate = (iso) => shortDate(iso) + '.' + iso.slice(0, 4)

const VIEWS = { wykres: 'Wykres', historia: 'Historia' }

// Zakładka „Progres": wykres ćwiczenia albo historia treningów
function Progress({ userId, view, onViewChange, onEdit }) {
  const user = USERS.find((u) => u.id === userId)

  return (
    <div className="p-3 pb-24">
      <h1 className="mb-1 text-3xl font-bold">Progres</h1>
      <p className="mb-4 text-neutral-400">{user.name}</p>

      <div className="mb-5 grid grid-cols-2 border-b border-neutral-800">
        {Object.entries(VIEWS).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => onViewChange(id)}
            aria-pressed={view === id}
            className={`-mb-px h-12 border-b-2 font-semibold ${
              view === id ? 'border-beige-300 text-beige-300' : 'border-transparent text-neutral-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 'historia' ? <History userId={userId} onEdit={onEdit} /> : <ExerciseChart userId={userId} />}
    </div>
  )
}

// Wybór ćwiczenia i wykres zmian w czasie
function ExerciseChart({ userId }) {
  const [exerciseId, setExerciseId] = useState(ALL_EXERCISES[0].id)
  const [metric, setMetric] = useState('maxKg')

  const history = getExerciseHistory(userId, exerciseId)

  return (
    <div>
      {/* Wybór ćwiczenia */}
      <label className="mb-1 block text-sm text-neutral-400" htmlFor="exercise">
        Ćwiczenie
      </label>
      <select
        id="exercise"
        value={exerciseId}
        onChange={(e) => setExerciseId(e.target.value)}
        className="mb-4 h-14 w-full rounded-xl bg-neutral-900 px-3 text-lg ring-1 ring-neutral-700
                   focus:outline-none focus:ring-2 focus:ring-beige-300"
      >
        {ALL_EXERCISES.map((exercise) => (
          <option key={exercise.id} value={exercise.id}>
            {exercise.name}
          </option>
        ))}
      </select>

      {/* Przełącznik miary */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        {Object.entries(METRICS).map(([id, m]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMetric(id)}
            aria-pressed={metric === id}
            className={`h-12 rounded-xl font-medium ${
              metric === id ? 'bg-beige-300 text-neutral-900' : 'bg-neutral-900 text-neutral-300 ring-1 ring-neutral-700'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {history.length === 0 ? (
        <p className="rounded-2xl bg-neutral-900 p-6 text-center text-neutral-400">
          Brak zapisanych treningów tego ćwiczenia. Zapisz trening, a pojawi się tu wykres.
        </p>
      ) : (
        <div className="rounded-2xl bg-neutral-900 p-3 ring-1 ring-neutral-800">
          <p className="mb-2 text-sm text-neutral-400">
            {METRICS[metric].label} ({METRICS[metric].unit}) · treningi: {history.length}
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                {/* Delikatna siatka i osie, żeby nie odciągały uwagi od linii */}
                <CartesianGrid stroke="#262626" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={shortDate}
                  tick={{ fill: '#a3a3a3', fontSize: 12 }}
                  stroke="#404040"
                />
                <YAxis
                  tick={{ fill: '#a3a3a3', fontSize: 12 }}
                  stroke="#404040"
                  domain={['auto', 'auto']}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{ background: '#171717', border: '1px solid #404040', borderRadius: 12 }}
                  labelStyle={{ color: '#f5f5f5' }}
                  itemStyle={{ color: '#f5f5f5' }}
                  labelFormatter={fullDate}
                  formatter={(value) => [`${value} ${METRICS[metric].unit}`, METRICS[metric].label]}
                />
                <Line
                  type="monotone"
                  dataKey={metric}
                  stroke="#e9dcc3"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#e9dcc3', stroke: '#171717', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}

export default Progress
