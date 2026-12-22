import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Clock3,
  MapPin,
  MoonStar,
  Settings,
  Sun,
  Sunrise,
  Utensils,
} from 'lucide-react'
import './App.css'

const prayerNames = [
  ['İmsak', '04:52', Sunrise],
  ['Güneş', '06:21', Sun],
  ['Öğle', '12:44', Sun],
  ['İkindi', '16:10', Sun],
  ['Akşam', '18:53', MoonStar],
  ['Yatsı', '20:13', MoonStar],
]

const tabs = [
  { id: 'today', label: 'Bugün', icon: Sun },
  { id: 'calendar', label: 'Takvim', icon: CalendarDays },
  { id: 'quran', label: 'Kur’an', icon: BookOpen },
  { id: 'kaza', label: 'Kaza', icon: Clock3 },
]

function App() {
  const [activeTab, setActiveTab] = useState('today')
  const [todayDate] = useState(() => new Date())
  const [location, setLocation] = useState('İstanbul')
  const [prayers, setPrayers] = useState(prayerNames)
  const [checkedPrayers, setCheckedPrayers] = useState(() => {
    return JSON.parse(localStorage.getItem('checkedPrayers') || '[]')
  })
  const [fastDone, setFastDone] = useState(
    () => localStorage.getItem('fastDone') === 'true',
  )
  const [monthStart, setMonthStart] = useState(() => new Date())
  const [quranPages, setQuranPages] = useState(
    () => Number(localStorage.getItem('quranPages') || 84),
  )
  const [kaza, setKaza] = useState(() => {
    return JSON.parse(
      localStorage.getItem('kaza') ||
        '{"Sabah":0,"Öğle":0,"İkindi":0,"Akşam":0,"Yatsı":0}',
    )
  })

  useEffect(() => {
    localStorage.setItem('checkedPrayers', JSON.stringify(checkedPrayers))
  }, [checkedPrayers])

  useEffect(() => {
    localStorage.setItem('fastDone', String(fastDone))
  }, [fastDone])

  useEffect(() => {
    localStorage.setItem('quranPages', String(quranPages))
  }, [quranPages])

  useEffect(() => {
    localStorage.setItem('kaza', JSON.stringify(kaza))
  }, [kaza])

  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const cityRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}`,
          )
          const cityData = await cityRes.json()
          setLocation(cityData.address?.city || cityData.address?.town || 'Konumunuz')

          const date = new Date()
          const dateStr = `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`
          const res = await fetch(
            `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${coords.latitude}&longitude=${coords.longitude}&method=13`,
          )
          const data = await res.json()
          if (data.code === 200) {
            const t = data.data.timings
            setPrayers([
              ['İmsak', t.Fajr, Sunrise],
              ['Güneş', t.Sunrise, Sun],
              ['Öğle', t.Dhuhr, Sun],
              ['İkindi', t.Asr, Sun],
              ['Akşam', t.Maghrib, MoonStar],
              ['Yatsı', t.Isha, MoonStar],
            ])
          }
        } catch {
          // Demo times remain visible when the device is offline.
        }
      },
      () => {},
      { timeout: 6000 },
    )
  }, [])

  const today = useMemo(() => {
    return todayDate.toLocaleDateString('tr-TR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
  }, [todayDate])

  const hijriDate = '27 Şaban 1448'
  const todayDay = todayDate.getDate()
  const progress = checkedPrayers.length + (fastDone ? 1 : 0)
  const progressPercent = Math.round((progress / 7) * 100)

  const togglePrayer = (name) => {
    setCheckedPrayers((items) =>
      items.includes(name) ? items.filter((item) => item !== name) : [...items, name],
    )
  }

  const calendarDays = useMemo(() => {
    const start = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1)
    const firstWeekDay = (start.getDay() + 6) % 7
    const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()
    const total = Math.ceil((firstWeekDay + daysInMonth) / 7) * 7
    return Array.from({ length: total }, (_, index) => {
      const day = index - firstWeekDay + 1
      return day > 0 && day <= daysInMonth ? day : null
    })
  }, [monthStart])

  const changeMonth = (amount) => {
    setMonthStart(
      (date) => new Date(date.getFullYear(), date.getMonth() + amount, 1),
    )
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="icon-button" aria-label="Profil">
          <CircleUserRound size={21} strokeWidth={1.8} />
        </button>
        <div className="brand">
          <MoonStar size={20} fill="currentColor" />
          <span>Nur</span>
        </div>
        <button className="icon-button" aria-label="Ayarlar">
          <Settings size={20} strokeWidth={1.8} />
        </button>
      </header>

      {activeTab === 'today' && (
        <div className="page today-page">
          <section className="date-row">
            <div>
              <p className="eyebrow">BUGÜN</p>
              <h1>{today}</h1>
              <div className="location"><MapPin size={13} /> {location}</div>
            </div>
            <div className="hijri">
              <MoonStar size={16} />
              <span>{hijriDate}</span>
            </div>
          </section>

          <section className="hero-card">
            <div className="hero-copy">
              <p>Günün ilerleyişi</p>
              <strong>%{progressPercent} tamamlandı</strong>
            </div>
            <div
              className="progress-ring"
              style={{ '--progress': `${progressPercent * 3.6}deg` }}
            >
              <div>
                <strong>{progress}</strong>
                <span>/ 7</span>
              </div>
            </div>
          </section>

          <button
            className={`fast-card ${fastDone ? 'done' : ''}`}
            onClick={() => setFastDone((done) => !done)}
          >
            <div className="fast-icon"><Utensils size={21} /></div>
            <div>
              <span>Günlük oruç</span>
              <strong>{fastDone ? 'Tutuldu' : 'Henüz işaretlenmedi'}</strong>
            </div>
            <div className={`check ${fastDone ? 'checked' : ''}`}>
              {fastDone && <Check size={15} />}
            </div>
          </button>

          <section className="section">
            <div className="section-title">
              <h2>Namaz Vakitleri</h2>
              <button onClick={() => setActiveTab('calendar')}>Takvim</button>
            </div>
            <div className="prayer-list">
              {prayers.map(([name, time, Icon]) => (
                <button
                  className={`prayer-row ${checkedPrayers.includes(name) ? 'done' : ''}`}
                  key={name}
                  onClick={() => togglePrayer(name)}
                >
                  <div className="prayer-name">
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{name}</span>
                  </div>
                  <strong>{time}</strong>
                  <div className={`check ${checkedPrayers.includes(name) ? 'checked' : ''}`}>
                    {checkedPrayers.includes(name) && <Check size={15} />}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="page">
          <section className="calendar-head">
            <button className="icon-button" onClick={() => changeMonth(-1)} aria-label="Önceki ay">
              <ChevronLeft size={20} />
            </button>
            <h1>
              {monthStart.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}
            </h1>
            <button className="icon-button" onClick={() => changeMonth(1)} aria-label="Sonraki ay">
              <ChevronRight size={20} />
            </button>
          </section>
          <section className="calendar-card">
            <div className="weekdays">
              {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <div className="calendar-grid">
              {calendarDays.map((day, index) => (
                <button
                  className={day === todayDay ? 'calendar-day today' : 'calendar-day'}
                  key={index}
                  disabled={!day}
                >
                  {day || ''}
                  {day && day % 7 === 3 && <span className="day-dot" />}
                </button>
              ))}
            </div>
          </section>

          <section className="three-month">
            <h2>Üç Aylık Süreç</h2>
            <div className="month-progress">
              {['Recep', 'Şaban', 'Ramazan'].map((month, index) => (
                <div key={month}>
                  <span>{index + 1}</span>
                  <strong>{month}</strong>
                  <div><i style={{ width: `${index === 1 ? 42 : index === 2 ? 18 : 68}%` }} /></div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'quran' && (
        <div className="page">
          <section className="quran-hero">
            <div className="quran-symbol"><BookOpen size={30} /></div>
            <p>Kur’an Okuma Takibi</p>
            <h1>{quranPages} / 604 sayfa</h1>
            <div className="quran-progress">
              <i style={{ width: `${Math.min((quranPages / 604) * 100, 100)}%` }} />
            </div>
          </section>
          <section className="section">
            <div className="section-title"><h2>Cüz Takibi</h2><span>30 Cüz</span></div>
            <div className="juz-grid">
              {Array.from({ length: 30 }, (_, index) => (
                <button
                  key={index}
                  className={quranPages >= (index + 1) * 20 ? 'done' : ''}
                  onClick={() =>
                    setQuranPages(Math.max(0, Math.min(604, (index + 1) * 20)))
                  }
                >
                  <span>{index + 1}</span>
                  {quranPages >= (index + 1) * 20 && <Check size={11} />}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'kaza' && (
        <div className="page">
          <section className="kaza-head">
            <p>KAZA NAMAZLARI</p>
            <h1>Borç Takibi</h1>
          </section>
          <section className="kaza-list">
            {Object.entries(kaza).map(([name, count]) => (
              <div className="kaza-row" key={name}>
                <div>
                  <strong>{name}</strong>
                  <span>{count} rekât</span>
                </div>
                <div className="counter-actions">
                  <button onClick={() => setKaza((items) => ({ ...items, [name]: Math.max(0, items[name] - 1) }))}>−</button>
                  <b>{count}</b>
                  <button onClick={() => setKaza((items) => ({ ...items, [name]: items[name] + 1 }))}>+</button>
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      <nav className="bottom-nav">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={activeTab === id ? 'active' : ''}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={20} strokeWidth={1.8} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </main>
  )
}

export default App
