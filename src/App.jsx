import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Clock3,
  Headphones,
  Languages,
  MapPin,
  MoonStar,
  Pause,
  Play,
  Settings,
  SkipBack,
  SkipForward,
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

const surahs = [
  ['Fatiha', 'Açılış', 7], ['Bakara', 'İnek', 286], ['Ali İmran', 'İmran ailesi', 200],
  ['Nisa', 'Kadınlar', 176], ['Maide', 'Sofra', 120], ['En’am', 'Davarlı hayvanlar', 165],
  ['A’raf', 'A’raf', 206], ['Enfal', 'Savaş ganimetleri', 75], ['Tevbe', 'Tevbe', 129],
  ['Yunus', 'Yunus', 109], ['Hud', 'Hud', 123], ['Yusuf', 'Yusuf', 111],
  ['Ra’d', 'Gök gürültüsü', 43], ['İbrahim', 'İbrahim', 52], ['Hicr', 'Hicr', 99],
  ['Nahl', 'Bal arısı', 128], ['İsra', 'Gece yolculuğu', 111], ['Kevser', 'Bol nimet', 3],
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
  const [selectedSurah, setSelectedSurah] = useState(1)
  const [quranMode, setQuranMode] = useState('read')
  const [surahSearch, setSurahSearch] = useState('')
  const [surahData, setSurahData] = useState(null)
  const [surahLoadedFor, setSurahLoadedFor] = useState(0)
  const [currentAyah, setCurrentAyah] = useState(1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [reciter, setReciter] = useState('Alafasy')
  const audioRef = useRef(null)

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
    let cancelled = false

    fetch(`https://api.alquran.cloud/v1/surah/${selectedSurah}/editions/quran-uthmani,tr.diyanet,en.transliteration`)
      .then((response) => response.json())
      .then((payload) => {
        if (payload.code !== 200) throw new Error('Sure bilgisi alınamadı')
        if (cancelled) return
        const [arabic, turkish, transliteration] = payload.data || []
        if (!arabic) return
        setSurahData({
          name: arabic.englishName,
          turkishName: surahs[selectedSurah - 1]?.[0] || arabic.name,
          ayahs: arabic.ayahs.map((ayah, index) => ({
            number: ayah.numberInSurah,
            arabic: ayah.text,
            turkish: turkish?.ayahs?.[index]?.text || '',
            transliteration: transliteration?.ayahs?.[index]?.text || '',
          })),
        })
        setCurrentAyah(1)
      })
      .catch(() => {
        if (cancelled) return
        setSurahData({
          turkishName: surahs[selectedSurah - 1]?.[0] || `Sure ${selectedSurah}`,
          ayahs: selectedSurah === 1
            ? [
                { number: 1, arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', transliteration: 'Bismillâhirrahmânirrahîm', turkish: 'Rahman ve Rahim olan Allah’ın adıyla.' },
                { number: 2, arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', transliteration: 'Elhamdü lillâhi rabbil âlemîn', turkish: 'Hamd, âlemlerin Rabbi Allah’a mahsustur.' },
                { number: 3, arabic: 'الرَّحْمَٰنِ الرَّحِيمِ', transliteration: 'Errahmânirrahîm', turkish: 'O Rahman ve Rahim’dir.' },
                { number: 4, arabic: 'مَالِكِ يَوْمِ الدِّينِ', transliteration: 'Mâliki yevmiddîn', turkish: 'Din gününün sahibidir.' },
                { number: 5, arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', transliteration: 'İyyâke na’büdü ve iyyâke neste’în', turkish: 'Yalnız Sana kulluk eder ve yalnız Senden yardım dileriz.' },
                { number: 6, arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', transliteration: 'İhdinassırâtal müstakîm', turkish: 'Bizi dosdoğru yola ulaştır.' },
                { number: 7, arabic: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', transliteration: 'Sırâtallezîne en’amte aleyhim, ğayril mağdûbi aleyhim veleddâllîn', turkish: 'Nimet verdiğin kimselerin yoluna; gazaba uğramışların veya sapmışların yoluna değil.' },
              ]
            : [],
        })
      })
      .finally(() => {
        if (!cancelled) setSurahLoadedFor(selectedSurah)
      })

    return () => {
      cancelled = true
    }
  }, [selectedSurah])

  const surahLoading = surahLoadedFor !== selectedSurah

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

  const padNumber = (number, length) => String(number).padStart(length, '0')

  const audioUrl = (ayahNumber) => {
    const folders = {
      Alafasy: 'Alafasy_128kbps',
      Husary: 'Husary_128kbps',
      Ayyoub: 'Muhammad_Ayyoub_128kbps',
    }
    return `https://everyayah.com/data/${folders[reciter]}/${padNumber(selectedSurah, 3)}${padNumber(ayahNumber, 3)}.mp3`
  }

  const playAyah = async (ayahNumber) => {
    setCurrentAyah(ayahNumber)
    setIsPlaying(true)
    if (!audioRef.current) return
    audioRef.current.src = audioUrl(ayahNumber)
    try {
      await audioRef.current.play()
    } catch {
      setIsPlaying(false)
    }
  }

  const togglePlayback = async () => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
      return
    }
    if (!audioRef.current.src) audioRef.current.src = audioUrl(currentAyah)
    try {
      await audioRef.current.play()
      setIsPlaying(true)
    } catch {
      setIsPlaying(false)
    }
  }

  const changeAyah = (amount) => {
    const total = surahData?.ayahs?.length || 7
    const next = Math.max(1, Math.min(total, currentAyah + amount))
    playAyah(next)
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

          <section className="quran-reader">
            <div className="quran-mode-tabs">
              <button className={quranMode === 'read' ? 'active' : ''} onClick={() => setQuranMode('read')}>
                <BookOpen size={15} /> Oku
              </button>
              <button className={quranMode === 'transliteration' ? 'active' : ''} onClick={() => setQuranMode('transliteration')}>
                <Languages size={15} /> Okunuş
              </button>
              <button className={quranMode === 'listen' ? 'active' : ''} onClick={() => setQuranMode('listen')}>
                <Headphones size={15} /> Dinle
              </button>
              <button className={quranMode === 'juz' ? 'active' : ''} onClick={() => setQuranMode('juz')}>
                <CalendarDays size={15} /> Cüz
              </button>
            </div>

            {quranMode !== 'juz' && (
              <>
                <label className="surah-search">
                  <span>SURE</span>
                  <input
                    value={surahSearch}
                    onChange={(event) => setSurahSearch(event.target.value)}
                    placeholder="Sure ara..."
                  />
                </label>

                {surahSearch && (
                  <div className="surah-results">
                    {surahs
                      .map((surah, index) => ({ surah, number: index + 1 }))
                      .filter(({ surah }) => surah[0].toLocaleLowerCase('tr').includes(surahSearch.toLocaleLowerCase('tr')))
                      .slice(0, 6)
                      .map(({ surah, number }) => (
                        <button
                          key={number}
                          onClick={() => {
                            setSelectedSurah(number)
                            setSurahSearch('')
                          }}
                        >
                          <span>{number}</span>
                          <strong>{surah[0]}</strong>
                          <small>{surah[1]}</small>
                        </button>
                      ))}
                  </div>
                )}

                <div className="sure-heading">
                  <button
                    className="icon-button"
                    onClick={() => setSelectedSurah((number) => Math.max(1, number - 1))}
                    aria-label="Önceki sure"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <div>
                    <p>{selectedSurah}. Sure</p>
                    <h2>{surahData?.turkishName || surahs[selectedSurah - 1]?.[0]}</h2>
                  </div>
                  <button
                    className="icon-button"
                    onClick={() => setSelectedSurah((number) => Math.min(surahs.length, number + 1))}
                    aria-label="Sonraki sure"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </>
            )}

            {quranMode === 'read' && (
              <div className="ayat-list">
                {surahLoading && <div className="loading-panel">Sure yükleniyor...</div>}
                {!surahLoading && surahData?.ayahs?.map((ayah) => (
                  <article
                    className={currentAyah === ayah.number ? 'ayat active' : 'ayat'}
                    key={ayah.number}
                    onClick={() => setCurrentAyah(ayah.number)}
                  >
                    <div className="ayah-number">{ayah.number}</div>
                    <p className="arabic">{ayah.arabic}</p>
                    {ayah.turkish && <p className="turkish">{ayah.turkish}</p>}
                  </article>
                ))}
              </div>
            )}

            {quranMode === 'transliteration' && (
              <div className="transliteration-panel">
                <div className="transliteration-note">
                  Latin harfli okunuş, Arapça metni takip etmeye yardımcı olur. Doğru telaffuz için Arapça metin ve ehil bir okuyucudan destek almanız önerilir.
                </div>
                {surahLoading && <div className="loading-panel">Okunuş yükleniyor...</div>}
                {!surahLoading && surahData?.ayahs?.length > 0 && surahData.ayahs.map((ayah) => (
                  <article
                    className={currentAyah === ayah.number ? 'transliteration-ayah active' : 'transliteration-ayah'}
                    key={ayah.number}
                    onClick={() => setCurrentAyah(ayah.number)}
                  >
                    <div className="ayah-number">{ayah.number}</div>
                    <p className="arabic">{ayah.arabic}</p>
                    <p className="latin-reading" lang="tr">{ayah.transliteration || 'Bu ayetin Latin harfli okunuşu şu anda yüklenemedi.'}</p>
                    {ayah.turkish && <p className="turkish">{ayah.turkish}</p>}
                  </article>
                ))}
                {!surahLoading && !surahData?.ayahs?.length && (
                  <div className="loading-panel">Bu sure için okunuş bilgisi şu anda alınamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.</div>
                )}
              </div>
            )}

            {quranMode === 'listen' && (
              <div className="listen-panel">
                <div className="now-playing">
                  <div className="disc"><MoonStar size={30} /></div>
                  <p>{selectedSurah}. Sure · {surahData?.turkishName || surahs[selectedSurah - 1]?.[0]}</p>
                  <h2>{currentAyah}. Ayet</h2>
                </div>
                <label className="reciter-select">
                  Okuyucu
                  <select value={reciter} onChange={(event) => setReciter(event.target.value)}>
                    <option value="Alafasy">Mişari Raşid el-Afasy</option>
                    <option value="Husary">Mahmud Halil el-Husari</option>
                    <option value="Ayyoub">Muhammed Eyyub</option>
                  </select>
                </label>
                <div className="audio-controls">
                  <button onClick={() => changeAyah(-1)} aria-label="Önceki ayet"><SkipBack size={20} /></button>
                  <button className="play-button" onClick={togglePlayback} aria-label={isPlaying ? 'Duraklat' : 'Oynat'}>
                    {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                  </button>
                  <button onClick={() => changeAyah(1)} aria-label="Sonraki ayet"><SkipForward size={20} /></button>
                </div>
                <input
                  className="ayah-slider"
                  type="range"
                  min="1"
                  max={surahData?.ayahs?.length || 7}
                  value={currentAyah}
                  onChange={(event) => playAyah(Number(event.target.value))}
                />
                <audio
                  ref={audioRef}
                  onEnded={() => changeAyah(1)}
                  onPause={() => setIsPlaying(false)}
                  onPlay={() => setIsPlaying(true)}
                />
              </div>
            )}

            {quranMode === 'juz' && (
              <div className="juz-panel">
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
              </div>
            )}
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
