import { useState, useEffect, useRef } from 'react'

const API_URL = 'http://localhost:3001/api'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [pacientes, setPacientes] = useState([])
  const [medicos, setMedicos] = useState([])
  const [citas, setCitas] = useState([])
  const [sesiones, setSesiones] = useState([])
  const [medicamentos, setMedicamentos] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [formData, setFormData] = useState({})
  const [syncStats, setSyncStats] = useState(null)
  const [syncHistory, setSyncHistory] = useState([])
  const [syncing, setSyncing] = useState(false)
  const [mongoData, setMongoData] = useState({ collection: '', data: [] })
  const [autoSyncConfig, setAutoSyncConfig] = useState(null)
  const [conflictLogs, setConflictLogs] = useState([])
  const [showOnlyUnresolved, setShowOnlyUnresolved] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  // Auto-refresh para sincronizacion
  useEffect(() => {
    if (currentPage === 'sincronizacion') {
      loadAutoSyncConfig()
      loadConflictLogs()
      const interval = setInterval(() => {
        loadConflictLogs()
        loadAutoSyncConfig()
        loadSyncData()
      }, 10000)
      return () => clearInterval(interval)
    }
  }, [currentPage, showOnlyUnresolved])

  const loadData = async () => {
    setLoading(true)
    try {
      const [pacientesRes, medicosRes, citasRes, sesionesRes, medicamentosRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/pacientes`).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`${API_URL}/medicos`).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`${API_URL}/citas`).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`${API_URL}/sesiones`).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`${API_URL}/medicamentos`).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`${API_URL}/estadisticas`).then(r => r.ok ? r.json() : {}).catch(() => ({}))
      ])
      setPacientes(Array.isArray(pacientesRes) ? pacientesRes : [])
      setMedicos(Array.isArray(medicosRes) ? medicosRes : [])
      setCitas(Array.isArray(citasRes) ? citasRes : [])
      setSesiones(Array.isArray(sesionesRes) ? sesionesRes : [])
      setMedicamentos(Array.isArray(medicamentosRes) ? medicamentosRes : [])
      setStats(statsRes || {})
    } catch (error) {
      console.error('Error cargando datos:', error)
    }
    setLoading(false)
  }

  const openModal = (type, item = null) => {
    setModalType(type)
    setSelectedItem(item)
    setFormData(item || {})
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setSelectedItem(null)
    setFormData({})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const endpoint = modalType.replace('nuevo-', '').replace('editar-', '')
      const method = selectedItem ? 'PUT' : 'POST'
      const url = selectedItem
        ? `${API_URL}/${endpoint}/${selectedItem.id || selectedItem._id}`
        : `${API_URL}/${endpoint}`

      // Para sesiones, agregar el nombre del paciente
      let dataToSend = { ...formData }
      if (endpoint === 'sesiones' && formData.paciente_id) {
        const paciente = pacientes.find(p => p.id == formData.paciente_id)
        if (paciente) {
          dataToSend.paciente_nombre = `${paciente.nombre} ${paciente.apellido}`
        }
      }

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend)
      })

      closeModal()
      loadData()
    } catch (error) {
      console.error('Error guardando:', error)
    }
  }

  const handleDelete = async (type, id) => {
    if (!window.confirm('¿Está seguro de eliminar este registro?')) return
    try {
      await fetch(`${API_URL}/${type}/${id}`, { method: 'DELETE' })
      loadData()
    } catch (error) {
      console.error('Error eliminando:', error)
    }
  }

  const loadSyncData = async () => {
    try {
      const [statsRes, historyRes] = await Promise.all([
        fetch(`${API_URL}/sync/stats`).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(`${API_URL}/sync/history`).then(r => r.ok ? r.json() : []).catch(() => [])
      ])
      setSyncStats(statsRes)
      setSyncHistory(Array.isArray(historyRes) ? historyRes : [])
    } catch (error) {
      console.error('Error cargando datos de sync:', error)
    }
  }

  const loadMongoCollection = async (collection) => {
    try {
      const res = await fetch(`${API_URL}/sync/mongo-data/${collection}`)
      const data = await res.json()
      setMongoData({ collection, data: Array.isArray(data) ? data : [] })
    } catch (error) {
      console.error('Error cargando coleccion:', error)
      setMongoData({ collection, data: [] })
    }
  }

  const loadAutoSyncConfig = async () => {
    try {
      const res = await fetch(`${API_URL}/sync/auto/config`)
      const data = await res.json()
      setAutoSyncConfig(data)
    } catch (error) {
      console.error('Error cargando config:', error)
    }
  }

  const loadConflictLogs = async () => {
    try {
      const res = await fetch(`${API_URL}/sync/logs?limit=100&unresolved=${showOnlyUnresolved}`)
      const data = await res.json()
      setConflictLogs(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error cargando logs:', error)
      setConflictLogs([])
    }
  }

  const toggleAutoSync = async () => {
    try {
      const endpoint = autoSyncConfig?.isRunning ? '/sync/auto/stop' : '/sync/auto/start'
      const res = await fetch(`${API_URL}${endpoint}`, { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setAutoSyncConfig(data.config)
      }
    } catch (error) {
      alert('Error: ' + error.message)
    }
  }

  const updateAutoSyncConfig = async (newConfig) => {
    try {
      const res = await fetch(`${API_URL}/sync/auto/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig)
      })
      const data = await res.json()
      setAutoSyncConfig(data)
    } catch (error) {
      alert('Error: ' + error.message)
    }
  }

  const runSyncNow = async () => {
    setSyncing(true)
    try {
      const res = await fetch(`${API_URL}/sync/auto/run-now`, { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        const conflicts = data.result?.conflictosDetectados?.length || 0
        const resolved = data.result?.conflictosResueltos?.length || 0
        alert(`Sincronizacion completada\n\nConflictos detectados: ${conflicts}\nConflictos resueltos: ${resolved}`)
        await Promise.all([loadData(), loadSyncData(), loadConflictLogs()])
      }
    } catch (error) {
      alert('Error: ' + error.message)
    }
    setSyncing(false)
  }

  const detectConflicts = async () => {
    try {
      const res = await fetch(`${API_URL}/sync/auto/detect-conflicts`)
      const data = await res.json()
      if (data.success) {
        alert(`Conflictos detectados: ${data.total}\n\nLos detalles se han guardado en el log.`)
        loadConflictLogs()
      }
    } catch (error) {
      alert('Error: ' + error.message)
    }
  }

  const clearLogs = async () => {
    if (!window.confirm('Estas seguro de eliminar todos los logs?')) return
    try {
      await fetch(`${API_URL}/sync/logs`, { method: 'DELETE' })
      setConflictLogs([])
    } catch (error) {
      alert('Error: ' + error.message)
    }
  }

  const renderDashboard = () => (
    <>
      <div className="page-header">
        <h2>Dashboard</h2>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">👥</div>
          <div className="stat-info">
            <h3>{stats.pacientes_activos || 0}</h3>
            <p>Pacientes Activos</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">🩺</div>
          <div className="stat-info">
            <h3>{stats.medicos_activos || 0}</h3>
            <p>Personal Medico</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">📅</div>
          <div className="stat-info">
            <h3>{stats.citas_hoy || 0}</h3>
            <p>Citas Hoy</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">📋</div>
          <div className="stat-info">
            <h3>{stats.sesiones_totales || 0}</h3>
            <p>Sesiones de Terapia</p>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>Ultimas Citas Programadas</h3>
        </div>
        <table>
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Medico</th>
              <th>Fecha/Hora</th>
              <th>Tipo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {citas.slice(0, 5).map(cita => (
              <tr key={cita.id}>
                <td>{cita.paciente_nombre} {cita.paciente_apellido}</td>
                <td>Dr. {cita.medico_nombre} {cita.medico_apellido}</td>
                <td>{new Date(cita.fecha_hora).toLocaleString()}</td>
                <td>{cita.tipo_consulta}</td>
                <td><span className={`badge badge-${cita.estado === 'Programada' ? 'info' : cita.estado === 'Completada' ? 'success' : 'warning'}`}>{cita.estado}</span></td>
              </tr>
            ))}
            {citas.length === 0 && (
              <tr><td colSpan="5" className="empty-state">No hay citas programadas</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderPacientes = () => (
    <>
      <div className="page-header">
        <h2>Pacientes</h2>
        <button className="btn btn-primary" onClick={() => openModal('pacientes')}>+ Nuevo Paciente</button>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Cedula</th>
              <th>Nombre</th>
              <th>Fecha Nacimiento</th>
              <th>Telefono</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map(p => (
              <tr key={p.id}>
                <td>{p.cedula}</td>
                <td>{p.nombre} {p.apellido}</td>
                <td>{new Date(p.fecha_nacimiento).toLocaleDateString()}</td>
                <td>{p.telefono || '-'}</td>
                <td><span className={`badge badge-${p.estado === 'Activo' ? 'success' : 'warning'}`}>{p.estado}</span></td>
                <td className="actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => openModal('pacientes', p)}>Editar</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete('pacientes', p.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
            {pacientes.length === 0 && (
              <tr><td colSpan="6" className="empty-state">No hay pacientes registrados</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderMedicos = () => (
    <>
      <div className="page-header">
        <h2>Personal Medico</h2>
        <button className="btn btn-primary" onClick={() => openModal('medicos')}>+ Nuevo Medico</button>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Cedula</th>
              <th>Nombre</th>
              <th>Especialidad</th>
              <th>Licencia</th>
              <th>Email</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {medicos.map(m => (
              <tr key={m.id}>
                <td>{m.cedula}</td>
                <td>Dr. {m.nombre} {m.apellido}</td>
                <td>{m.especialidad}</td>
                <td>{m.licencia_profesional}</td>
                <td>{m.email || '-'}</td>
                <td><span className={`badge badge-${m.estado === 'Activo' ? 'success' : 'warning'}`}>{m.estado}</span></td>
                <td className="actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => openModal('medicos', m)}>Editar</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete('medicos', m.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
            {medicos.length === 0 && (
              <tr><td colSpan="7" className="empty-state">No hay medicos registrados</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderCitas = () => (
    <>
      <div className="page-header">
        <h2>Citas</h2>
        <button className="btn btn-primary" onClick={() => openModal('citas')}>+ Nueva Cita</button>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Medico</th>
              <th>Fecha/Hora</th>
              <th>Tipo</th>
              <th>Duracion</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {citas.map(c => (
              <tr key={c.id}>
                <td>{c.paciente_nombre} {c.paciente_apellido}</td>
                <td>Dr. {c.medico_nombre} {c.medico_apellido}</td>
                <td>{new Date(c.fecha_hora).toLocaleString()}</td>
                <td>{c.tipo_consulta}</td>
                <td>{c.duracion_minutos} min</td>
                <td><span className={`badge badge-${c.estado === 'Programada' ? 'info' : c.estado === 'Completada' ? 'success' : 'warning'}`}>{c.estado}</span></td>
                <td className="actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => openModal('citas', c)}>Editar</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete('citas', c.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
            {citas.length === 0 && (
              <tr><td colSpan="7" className="empty-state">No hay citas programadas</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderSesiones = () => (
    <>
      <div className="page-header">
        <h2>Sesiones de Terapia</h2>
        <button className="btn btn-primary" onClick={() => openModal('sesiones')}>+ Nueva Sesion</button>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Tipo Terapia</th>
              <th>Fecha</th>
              <th>Duracion</th>
              <th>Estado Emocional</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {sesiones.map(s => (
              <tr key={s._id}>
                <td>{s.paciente_nombre}</td>
                <td>{s.tipo_terapia}</td>
                <td>{new Date(s.fecha).toLocaleString()}</td>
                <td>{s.duracion_minutos} min</td>
                <td>{s.estado_emocional || '-'}</td>
                <td className="actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => openModal('sesiones', s)}>Ver/Editar</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete('sesiones', s._id)}>Eliminar</button>
                </td>
              </tr>
            ))}
            {sesiones.length === 0 && (
              <tr><td colSpan="6" className="empty-state">No hay sesiones registradas</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderMedicamentos = () => (
    <>
      <div className="page-header">
        <h2>Medicamentos</h2>
        <button className="btn btn-primary" onClick={() => openModal('medicamentos')}>+ Nuevo Medicamento</button>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Nombre Comercial</th>
              <th>Nombre Generico</th>
              <th>Presentacion</th>
              <th>Dosis Estandar</th>
              <th>Tipo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {medicamentos.map(m => (
              <tr key={m.id}>
                <td>{m.nombre_comercial}</td>
                <td>{m.nombre_generico}</td>
                <td>{m.presentacion || '-'}</td>
                <td>{m.dosis_estandar || '-'}</td>
                <td>{m.tipo || '-'}</td>
                <td className="actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => openModal('medicamentos', m)}>Editar</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete('medicamentos', m.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
            {medicamentos.length === 0 && (
              <tr><td colSpan="6" className="empty-state">No hay medicamentos registrados</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )

  const renderSincronizacion = () => {
    return (
      <>
        <div className="page-header">
          <h2>Sincronizacion Automatica</h2>
          <span style={{
            padding: '8px 16px',
            borderRadius: '20px',
            background: autoSyncConfig?.isRunning ? '#4caf50' : '#ff9800',
            color: '#fff',
            fontSize: '0.9rem',
            fontWeight: 'bold'
          }}>
            {autoSyncConfig?.isRunning ? '● ACTIVA' : '○ INACTIVA'}
          </span>
        </div>

        {/* Estado del Sistema */}
        <div className="detail-card" style={{marginBottom: '20px', background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)', color: '#fff'}}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', textAlign: 'center'}}>
            <div>
              <div style={{fontSize: '2rem', fontWeight: 'bold'}}>{autoSyncConfig?.intervalMinutes || 2} min</div>
              <div style={{opacity: 0.8}}>Intervalo de Sync</div>
            </div>
            <div>
              <div style={{fontSize: '2rem', fontWeight: 'bold'}}>{conflictLogs.filter(l => l.tipo === 'DATA_CONFLICT').length}</div>
              <div style={{opacity: 0.8}}>Conflictos Detectados</div>
            </div>
            <div>
              <div style={{fontSize: '2rem', fontWeight: 'bold'}}>{conflictLogs.filter(l => l.tipo === 'DATA_CONFLICT' && l.resuelto).length}</div>
              <div style={{opacity: 0.8}}>Conflictos Resueltos</div>
            </div>
            <div>
              <div style={{fontSize: '2rem', fontWeight: 'bold'}}>{conflictLogs.filter(l => l.tipo === 'SYNC_COMPLETED').length}</div>
              <div style={{opacity: 0.8}}>Sincronizaciones</div>
            </div>
          </div>
        </div>

        {/* Reglas Activas (solo lectura) */}
        <div className="detail-card" style={{marginBottom: '20px'}}>
          <h3 style={{marginBottom: '15px'}}>Reglas de Sincronizacion (Automaticas)</h3>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px'}}>
            {['pacientes', 'medicos', 'sesiones'].map(entidad => {
              const rule = autoSyncConfig?.rules?.[entidad] || {}
              const directionText = {
                'pg_to_mongo': 'PostgreSQL → MongoDB',
                'mongo_to_pg': 'MongoDB → PostgreSQL',
                'bidirectional': 'Bidireccional'
              }[rule.direction] || 'PostgreSQL → MongoDB'
              const strategyText = {
                'ultima_actualizacion': 'Ultima Actualizacion',
                'prioridad_postgres': 'Prioridad PostgreSQL',
                'prioridad_mongo': 'Prioridad MongoDB'
              }[rule.conflictStrategy] || 'Ultima Actualizacion'

              return (
                <div key={entidad} style={{
                  padding: '15px',
                  background: rule.enabled !== false ? '#e8f5e9' : '#ffebee',
                  borderRadius: '8px',
                  borderLeft: `4px solid ${rule.enabled !== false ? '#4caf50' : '#f44336'}`
                }}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'}}>
                    <h4 style={{margin: 0, textTransform: 'capitalize'}}>{entidad}</h4>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '10px',
                      background: rule.enabled !== false ? '#4caf50' : '#f44336',
                      color: '#fff',
                      fontSize: '0.75rem'
                    }}>
                      {rule.enabled !== false ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                  </div>
                  <div style={{fontSize: '0.85rem', color: '#666'}}>
                    <div>Direccion: <strong>{directionText}</strong></div>
                    <div>Conflictos: <strong>{strategyText}</strong></div>
                    <div>Auto-resolver: <strong>{rule.autoResolve !== false ? 'Si' : 'No'}</strong></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Log de Conflictos */}
        <div className="detail-card" style={{marginBottom: '20px'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px'}}>
            <h3 style={{margin: 0}}>Log de Eventos (Auto-actualiza cada 10s)</h3>
            <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
              <label style={{display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.9rem'}}>
                <input
                  type="checkbox"
                  checked={showOnlyUnresolved}
                  onChange={e => {
                    setShowOnlyUnresolved(e.target.checked)
                    setTimeout(loadConflictLogs, 100)
                  }}
                />
                Solo sin resolver
              </label>
              <button className="btn btn-secondary btn-sm" onClick={loadConflictLogs}>Actualizar</button>
            </div>
          </div>

          <div style={{maxHeight: '400px', overflow: 'auto', background: '#1e1e1e', borderRadius: '8px', padding: '15px'}}>
            {conflictLogs.length === 0 ? (
              <div style={{color: '#888', textAlign: 'center', padding: '20px'}}>No hay logs registrados</div>
            ) : (
              conflictLogs.map((log, i) => (
                <div
                  key={log.id || i}
                  style={{
                    padding: '10px 12px',
                    marginBottom: '8px',
                    borderRadius: '6px',
                    background: log.tipo === 'DATA_CONFLICT'
                      ? (log.resuelto ? '#1b3a1b' : '#3a1b1b')
                      : log.tipo === 'SYNC_COMPLETED' ? '#1b2d3a'
                      : log.tipo === 'SYNC_ERROR' ? '#3a1b1b'
                      : '#2d2d2d',
                    borderLeft: `4px solid ${
                      log.tipo === 'DATA_CONFLICT'
                        ? (log.resuelto ? '#4caf50' : '#f44336')
                        : log.tipo === 'SYNC_COMPLETED' ? '#2196f3'
                        : log.tipo === 'SYNC_ERROR' ? '#f44336'
                        : '#9e9e9e'
                    }`
                  }}
                >
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px'}}>
                    <div style={{flex: 1}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px'}}>
                        <span style={{
                          fontSize: '0.75rem',
                          padding: '2px 6px',
                          borderRadius: '3px',
                          background: log.tipo === 'DATA_CONFLICT' ? '#ff9800'
                            : log.tipo === 'SYNC_COMPLETED' ? '#4caf50'
                            : log.tipo === 'CONFIG_CHANGE' ? '#9c27b0'
                            : '#f44336',
                          color: '#fff'
                        }}>
                          {log.tipo}
                        </span>
                        {log.entidad && (
                          <span style={{color: '#90caf9', fontSize: '0.85rem'}}>{log.entidad}</span>
                        )}
                        {log.registro_id && (
                          <span style={{color: '#ce93d8', fontSize: '0.85rem'}}>ID: {log.registro_id}</span>
                        )}
                        {log.resuelto !== null && (
                          <span style={{
                            fontSize: '0.75rem',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            background: log.resuelto ? '#4caf50' : '#f44336',
                            color: '#fff'
                          }}>
                            {log.resuelto ? 'RESUELTO' : 'PENDIENTE'}
                          </span>
                        )}
                      </div>
                      <div style={{color: '#e0e0e0', fontSize: '0.9rem'}}>{log.mensaje}</div>
                      {log.resolucion && (
                        <div style={{color: '#81c784', fontSize: '0.85rem', marginTop: '4px'}}>
                          Resolucion: {log.resolucion}
                        </div>
                      )}
                      {log.detalles && (
                        <details style={{marginTop: '6px'}}>
                          <summary style={{color: '#90a4ae', fontSize: '0.8rem', cursor: 'pointer'}}>Ver detalles</summary>
                          <pre style={{
                            color: '#b0bec5',
                            fontSize: '0.75rem',
                            margin: '5px 0 0',
                            padding: '8px',
                            background: '#121212',
                            borderRadius: '4px',
                            overflow: 'auto',
                            maxHeight: '150px'
                          }}>
                            {typeof log.detalles === 'string' ? log.detalles : JSON.stringify(log.detalles, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                    <div style={{color: '#888', fontSize: '0.75rem', whiteSpace: 'nowrap'}}>
                      {new Date(log.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Comparacion de Datos */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">🐘</div>
            <div className="stat-info">
              <h3>{syncStats?.postgresql?.pacientes || 0}</h3>
              <p>Pacientes PostgreSQL</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">🍃</div>
            <div className="stat-info">
              <h3>{syncStats?.mongodb?.pacientes_sync || 0}</h3>
              <p>Pacientes MongoDB</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">🐘</div>
            <div className="stat-info">
              <h3>{syncStats?.postgresql?.medicos || 0}</h3>
              <p>Medicos PostgreSQL</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">🍃</div>
            <div className="stat-info">
              <h3>{syncStats?.mongodb?.sesiones_terapia || 0}</h3>
              <p>Sesiones MongoDB</p>
            </div>
          </div>
        </div>

        {/* Visor de Datos MongoDB */}
        <div className="detail-card" style={{marginTop: '20px'}}>
          <h3 style={{marginBottom: '20px'}}>Visor de Datos Sincronizados (MongoDB)</h3>
          <div style={{display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap'}}>
            <button className="btn btn-secondary btn-sm" onClick={() => loadMongoCollection('pacientes_completos')}>
              Pacientes
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => loadMongoCollection('medicos_sync')}>
              Medicos
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => loadMongoCollection('sesiones_terapia')}>
              Sesiones
            </button>
          </div>
          {mongoData.collection && (
            <div style={{background: '#263238', borderRadius: '8px', padding: '15px', maxHeight: '300px', overflow: 'auto'}}>
              <div style={{color: '#80cbc4', marginBottom: '10px', fontFamily: 'monospace'}}>
                db.{mongoData.collection}.find() - {mongoData.data.length} documentos
              </div>
              <pre style={{color: '#a5d6a7', margin: 0, fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap'}}>
                {JSON.stringify(mongoData.data, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Historial de Sincronizaciones */}
        <div className="table-container" style={{marginTop: '20px'}}>
          <div className="table-header">
            <h3>Historial de Sincronizaciones</h3>
          </div>
          <table>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Entidad</th>
                <th>Procesados</th>
                <th>Exitosos</th>
                <th>Fallidos</th>
                <th>Estado</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {syncHistory.slice(0, 10).map((log, i) => (
                <tr key={log.id || i}>
                  <td>{log.tipo_sincronizacion}</td>
                  <td>{log.entidad}</td>
                  <td>{log.registros_procesados}</td>
                  <td style={{color: '#388e3c'}}>{log.registros_exitosos}</td>
                  <td style={{color: log.registros_fallidos > 0 ? '#d32f2f' : 'inherit'}}>{log.registros_fallidos}</td>
                  <td><span className={`badge badge-${log.estado === 'Completado' ? 'success' : 'warning'}`}>{log.estado}</span></td>
                  <td>{new Date(log.fecha_inicio).toLocaleString()}</td>
                </tr>
              ))}
              {syncHistory.length === 0 && (
                <tr><td colSpan="8" className="empty-state">No hay historial de sincronizaciones</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </>
    )
  }

  const renderModal = () => {
    if (!showModal) return null

    return (
      <div className="modal-overlay" onClick={closeModal}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h3>{selectedItem ? 'Editar' : 'Nuevo'} {modalType.charAt(0).toUpperCase() + modalType.slice(1, -1)}</h3>
            <button className="modal-close" onClick={closeModal}>&times;</button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {modalType === 'pacientes' && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Cedula *</label>
                      <input type="text" value={formData.cedula || ''} onChange={e => setFormData({...formData, cedula: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Genero</label>
                      <select value={formData.genero || ''} onChange={e => setFormData({...formData, genero: e.target.value})}>
                        <option value="">Seleccionar</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Nombre *</label>
                      <input type="text" value={formData.nombre || ''} onChange={e => setFormData({...formData, nombre: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Apellido *</label>
                      <input type="text" value={formData.apellido || ''} onChange={e => setFormData({...formData, apellido: e.target.value})} required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Fecha Nacimiento *</label>
                      <input type="date" value={formData.fecha_nacimiento?.split('T')[0] || ''} onChange={e => setFormData({...formData, fecha_nacimiento: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Telefono</label>
                      <input type="tel" value={formData.telefono || ''} onChange={e => setFormData({...formData, telefono: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Direccion</label>
                    <input type="text" value={formData.direccion || ''} onChange={e => setFormData({...formData, direccion: e.target.value})} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Contacto Emergencia</label>
                      <input type="text" value={formData.contacto_emergencia || ''} onChange={e => setFormData({...formData, contacto_emergencia: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Telefono Emergencia</label>
                      <input type="tel" value={formData.telefono_emergencia || ''} onChange={e => setFormData({...formData, telefono_emergencia: e.target.value})} />
                    </div>
                  </div>
                  {selectedItem && (
                    <div className="form-group">
                      <label>Estado</label>
                      <select value={formData.estado || 'Activo'} onChange={e => setFormData({...formData, estado: e.target.value})}>
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                        <option value="Alta">Alta</option>
                      </select>
                    </div>
                  )}
                  <div className="form-group">
                    <label>Observaciones</label>
                    <textarea rows="3" value={formData.observaciones || ''} onChange={e => setFormData({...formData, observaciones: e.target.value})} />
                  </div>
                </>
              )}

              {modalType === 'medicos' && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Cedula *</label>
                      <input type="text" value={formData.cedula || ''} onChange={e => setFormData({...formData, cedula: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Licencia Profesional</label>
                      <input type="text" value={formData.licencia_profesional || ''} onChange={e => setFormData({...formData, licencia_profesional: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Nombre *</label>
                      <input type="text" value={formData.nombre || ''} onChange={e => setFormData({...formData, nombre: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Apellido *</label>
                      <input type="text" value={formData.apellido || ''} onChange={e => setFormData({...formData, apellido: e.target.value})} required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Especialidad *</label>
                      <select value={formData.especialidad || ''} onChange={e => setFormData({...formData, especialidad: e.target.value})} required>
                        <option value="">Seleccionar</option>
                        <option value="Psiquiatria">Psiquiatria</option>
                        <option value="Psicologia">Psicologia</option>
                        <option value="Neurologia">Neurologia</option>
                        <option value="Medicina General">Medicina General</option>
                        <option value="Enfermeria">Enfermeria</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Telefono</label>
                      <input type="tel" value={formData.telefono || ''} onChange={e => setFormData({...formData, telefono: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
                  </div>
                  {selectedItem && (
                    <div className="form-group">
                      <label>Estado</label>
                      <select value={formData.estado || 'Activo'} onChange={e => setFormData({...formData, estado: e.target.value})}>
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                      </select>
                    </div>
                  )}
                </>
              )}

              {modalType === 'citas' && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Paciente *</label>
                      <select value={formData.paciente_id || ''} onChange={e => setFormData({...formData, paciente_id: e.target.value})} required>
                        <option value="">Seleccionar paciente</option>
                        {pacientes.map(p => (
                          <option key={p.id} value={p.id}>{p.nombre} {p.apellido}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Medico *</label>
                      <select value={formData.medico_id || ''} onChange={e => setFormData({...formData, medico_id: e.target.value})} required>
                        <option value="">Seleccionar medico</option>
                        {medicos.map(m => (
                          <option key={m.id} value={m.id}>Dr. {m.nombre} {m.apellido}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Fecha y Hora *</label>
                      <input type="datetime-local" value={formData.fecha_hora?.slice(0,16) || ''} onChange={e => setFormData({...formData, fecha_hora: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Duracion (min)</label>
                      <input type="number" value={formData.duracion_minutos || 45} onChange={e => setFormData({...formData, duracion_minutos: e.target.value})} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Tipo de Consulta *</label>
                    <select value={formData.tipo_consulta || ''} onChange={e => setFormData({...formData, tipo_consulta: e.target.value})} required>
                      <option value="">Seleccionar</option>
                      <option value="Primera consulta">Primera consulta</option>
                      <option value="Control">Control</option>
                      <option value="Seguimiento">Seguimiento</option>
                      <option value="Urgencia">Urgencia</option>
                      <option value="Evaluacion">Evaluacion</option>
                    </select>
                  </div>
                  {selectedItem && (
                    <div className="form-group">
                      <label>Estado</label>
                      <select value={formData.estado || 'Programada'} onChange={e => setFormData({...formData, estado: e.target.value})}>
                        <option value="Programada">Programada</option>
                        <option value="Completada">Completada</option>
                        <option value="Cancelada">Cancelada</option>
                        <option value="No asistio">No asistio</option>
                      </select>
                    </div>
                  )}
                  <div className="form-group">
                    <label>Motivo</label>
                    <textarea rows="3" value={formData.motivo || ''} onChange={e => setFormData({...formData, motivo: e.target.value})} />
                  </div>
                </>
              )}

              {modalType === 'sesiones' && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Paciente *</label>
                      <select value={formData.paciente_id || ''} onChange={e => setFormData({...formData, paciente_id: e.target.value})} required>
                        <option value="">Seleccionar paciente</option>
                        {pacientes.map(p => (
                          <option key={p.id} value={p.id}>{p.nombre} {p.apellido}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Medico *</label>
                      <select value={formData.medico_id || ''} onChange={e => setFormData({...formData, medico_id: e.target.value})} required>
                        <option value="">Seleccionar medico</option>
                        {medicos.map(m => (
                          <option key={m.id} value={m.id}>Dr. {m.nombre} {m.apellido}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Tipo de Terapia *</label>
                      <select value={formData.tipo_terapia || ''} onChange={e => setFormData({...formData, tipo_terapia: e.target.value})} required>
                        <option value="">Seleccionar</option>
                        <option value="Cognitivo-conductual">Cognitivo-conductual</option>
                        <option value="Psicoanalisis">Psicoanalisis</option>
                        <option value="Terapia grupal">Terapia grupal</option>
                        <option value="Terapia familiar">Terapia familiar</option>
                        <option value="Terapia ocupacional">Terapia ocupacional</option>
                        <option value="Arte terapia">Arte terapia</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Fecha *</label>
                      <input type="datetime-local" value={formData.fecha?.slice(0,16) || ''} onChange={e => setFormData({...formData, fecha: e.target.value})} required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Duracion (min)</label>
                      <input type="number" value={formData.duracion_minutos || 45} onChange={e => setFormData({...formData, duracion_minutos: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Estado Emocional</label>
                      <select value={formData.estado_emocional || ''} onChange={e => setFormData({...formData, estado_emocional: e.target.value})}>
                        <option value="">Seleccionar</option>
                        <option value="Estable">Estable</option>
                        <option value="Ansioso">Ansioso</option>
                        <option value="Deprimido">Deprimido</option>
                        <option value="Agitado">Agitado</option>
                        <option value="Mejorado">Mejorado</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Notas Clinicas</label>
                    <textarea rows="3" value={formData.notas_clinicas || ''} onChange={e => setFormData({...formData, notas_clinicas: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Progreso</label>
                    <textarea rows="2" value={formData.progreso || ''} onChange={e => setFormData({...formData, progreso: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Proximos Pasos</label>
                    <textarea rows="2" value={formData.proximos_pasos || ''} onChange={e => setFormData({...formData, proximos_pasos: e.target.value})} />
                  </div>
                </>
              )}

              {modalType === 'medicamentos' && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Nombre Comercial *</label>
                      <input type="text" value={formData.nombre_comercial || ''} onChange={e => setFormData({...formData, nombre_comercial: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Nombre Generico *</label>
                      <input type="text" value={formData.nombre_generico || ''} onChange={e => setFormData({...formData, nombre_generico: e.target.value})} required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Presentacion</label>
                      <input type="text" value={formData.presentacion || ''} onChange={e => setFormData({...formData, presentacion: e.target.value})} placeholder="Ej: Tabletas 10mg" />
                    </div>
                    <div className="form-group">
                      <label>Dosis Estandar</label>
                      <input type="text" value={formData.dosis_estandar || ''} onChange={e => setFormData({...formData, dosis_estandar: e.target.value})} placeholder="Ej: 10-20mg/dia" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Tipo</label>
                    <select value={formData.tipo || ''} onChange={e => setFormData({...formData, tipo: e.target.value})}>
                      <option value="">Seleccionar</option>
                      <option value="Antipsicotico">Antipsicotico</option>
                      <option value="Antidepresivo">Antidepresivo</option>
                      <option value="Ansiolitico">Ansiolitico</option>
                      <option value="Estabilizador del animo">Estabilizador del animo</option>
                      <option value="Hipnotico">Hipnotico</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Contraindicaciones</label>
                    <textarea rows="2" value={formData.contraindicaciones || ''} onChange={e => setFormData({...formData, contraindicaciones: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Efectos Secundarios</label>
                    <textarea rows="2" value={formData.efectos_secundarios || ''} onChange={e => setFormData({...formData, efectos_secundarios: e.target.value})} />
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
              <button type="submit" className="btn btn-primary">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  const renderContent = () => {
    if (loading) return <div className="loading">Cargando...</div>

    switch(currentPage) {
      case 'dashboard': return renderDashboard()
      case 'pacientes': return renderPacientes()
      case 'medicos': return renderMedicos()
      case 'citas': return renderCitas()
      case 'sesiones': return renderSesiones()
      case 'medicamentos': return renderMedicamentos()
      case 'sincronizacion': return renderSincronizacion()
      default: return renderDashboard()
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>Hospital Psiquiatrico</h1>
          <p>Sistema de Gestion</p>
        </div>
        <nav>
          <ul className="nav-menu">
            <li className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`} onClick={() => setCurrentPage('dashboard')}>
              <span className="nav-icon">📊</span> Dashboard
            </li>
            <li className={`nav-item ${currentPage === 'pacientes' ? 'active' : ''}`} onClick={() => setCurrentPage('pacientes')}>
              <span className="nav-icon">👥</span> Pacientes
            </li>
            <li className={`nav-item ${currentPage === 'medicos' ? 'active' : ''}`} onClick={() => setCurrentPage('medicos')}>
              <span className="nav-icon">🩺</span> Personal Medico
            </li>
            <li className={`nav-item ${currentPage === 'citas' ? 'active' : ''}`} onClick={() => setCurrentPage('citas')}>
              <span className="nav-icon">📅</span> Citas
            </li>
            <li className={`nav-item ${currentPage === 'sesiones' ? 'active' : ''}`} onClick={() => setCurrentPage('sesiones')}>
              <span className="nav-icon">📋</span> Sesiones Terapia
            </li>
            <li className={`nav-item ${currentPage === 'medicamentos' ? 'active' : ''}`} onClick={() => setCurrentPage('medicamentos')}>
              <span className="nav-icon">💊</span> Medicamentos
            </li>
            <li className={`nav-item ${currentPage === 'sincronizacion' ? 'active' : ''}`} onClick={() => setCurrentPage('sincronizacion')}>
              <span className="nav-icon">🔄</span> Sincronizacion
            </li>
          </ul>
        </nav>
      </aside>

      <main className="main-content">
        {renderContent()}
      </main>

      {renderModal()}
    </div>
  )
}

export default App
