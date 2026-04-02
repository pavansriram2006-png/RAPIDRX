import { useEffect, useState } from 'react'
import { medicineAPI } from '../services/api'

function PharmacyDashboard() {
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddMedicineOpen, setIsAddMedicineOpen] = useState(false)
  const [medicineForm, setMedicineForm] = useState({
    name: '',
    generic_name: '',
    manufacturer: '',
    description: '',
    dosage_form: '',
    strength: '',
    composition: '',
    indications: '',
    requires_prescription: false,
  })
  const [medicineFormState, setMedicineFormState] = useState({
    loading: false,
    error: '',
    success: '',
  })

  useEffect(() => {
    const loadMedicines = async () => {
      try {
        const response = await medicineAPI.searchMedicines('')
        setMedicines(response.data || [])
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load medicines.')
      } finally {
        setLoading(false)
      }
    }

    loadMedicines()
  }, [])

  const handleMedicineFormChange = (event) => {
    const { name, value, type, checked } = event.target
    setMedicineForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const createMedicine = async (event) => {
    event.preventDefault()
    setMedicineFormState({ loading: true, error: '', success: '' })

    try {
      await medicineAPI.createMedicine({
        ...medicineForm,
        description: medicineForm.description || null,
        dosage_form: medicineForm.dosage_form || null,
        strength: medicineForm.strength || null,
        composition: medicineForm.composition || null,
        indications: medicineForm.indications || null,
      })

      const response = await medicineAPI.searchMedicines(searchQuery.trim())
      setMedicines(response.data || [])
      setMedicineForm({
        name: '',
        generic_name: '',
        manufacturer: '',
        description: '',
        dosage_form: '',
        strength: '',
        composition: '',
        indications: '',
        requires_prescription: false,
      })
      setIsAddMedicineOpen(false)
      setMedicineFormState({
        loading: false,
        error: '',
        success: 'Medicine added successfully.',
      })
    } catch (err) {
      setMedicineFormState({
        loading: false,
        error: err.response?.data?.detail || 'Failed to add medicine.',
        success: '',
      })
    }
  }

  const filteredMedicines = medicines.filter((medicine) => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) {
      return true
    }

    return (
      (medicine.name || '').toLowerCase().includes(query) ||
      (medicine.generic_name || '').toLowerCase().includes(query) ||
      (medicine.manufacturer || '').toLowerCase().includes(query)
    )
  })

  return (
    <div className="page">
      <div className="page-header">
        <h1>Pharmacy Dashboard</h1>
        <p>View the full medicines catalog for inventory and order management</p>
      </div>

      <div className="dashboard-actions">
        <button type="button" className="btn btn-primary" onClick={() => setIsAddMedicineOpen(true)}>
          Add New Medicine
        </button>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <h3>Total Medicines Available</h3>
        <p style={{ fontSize: '28px', fontWeight: '700', margin: 0 }}>
          {medicines.length}
        </p>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <h3>Medicines Catalog</h3>
        <p>All medicines currently stored in the system are shown below.</p>
        <div className="form-group" style={{ marginTop: '16px', marginBottom: 0 }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search medicine by name, generic name, or manufacturer"
          />
        </div>
      </div>

      {loading ? (
        <div className="card">
          <p>Loading medicines...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filteredMedicines.length === 0 ? (
        <div className="card">
          <p>No medicines found in the database.</p>
        </div>
      ) : (
        <div className="orders-list">
          {filteredMedicines.map((medicine) => (
            <div key={medicine.id} className="card">
              <h3>{medicine.name}</h3>
              <p><strong>Generic Name:</strong> {medicine.generic_name}</p>
              <p><strong>Manufacturer:</strong> {medicine.manufacturer}</p>
              <p><strong>Dosage Form:</strong> {medicine.dosage_form || 'N/A'}</p>
              <p><strong>Strength:</strong> {medicine.strength || 'N/A'}</p>
              <p><strong>Composition:</strong> {medicine.composition || 'N/A'}</p>
              <p><strong>Indications:</strong> {medicine.indications || 'N/A'}</p>
              <p><strong>Requires Prescription:</strong> {medicine.requires_prescription ? 'Yes' : 'No'}</p>
              {medicine.description && <p><strong>Description:</strong> {medicine.description}</p>}
            </div>
          ))}
        </div>
      )}

      {isAddMedicineOpen && (
        <div
          role="presentation"
          onClick={() => setIsAddMedicineOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '16px',
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pharmacy-add-medicine-title"
            onClick={(event) => event.stopPropagation()}
            className="card"
            style={{
              width: 'min(900px, 100%)',
              maxHeight: '90vh',
              overflowY: 'auto',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setIsAddMedicineOpen(false)}
              className="btn btn-secondary"
              style={{ position: 'absolute', top: '16px', right: '16px' }}
            >
              Close
            </button>

            <h2 id="pharmacy-add-medicine-title">Add New Medicine</h2>
            <p>Add a medicine to the system from the pharmacy dashboard.</p>

            <form onSubmit={createMedicine}>
              <div className="advanced-search-grid">
                <div className="form-group">
                  <label>Medicine Name *</label>
                  <input name="name" value={medicineForm.name} onChange={handleMedicineFormChange} required />
                </div>
                <div className="form-group">
                  <label>Generic Name *</label>
                  <input name="generic_name" value={medicineForm.generic_name} onChange={handleMedicineFormChange} required />
                </div>
                <div className="form-group">
                  <label>Manufacturer *</label>
                  <input name="manufacturer" value={medicineForm.manufacturer} onChange={handleMedicineFormChange} required />
                </div>
                <div className="form-group">
                  <label>Dosage Form</label>
                  <input name="dosage_form" value={medicineForm.dosage_form} onChange={handleMedicineFormChange} />
                </div>
                <div className="form-group">
                  <label>Strength</label>
                  <input name="strength" value={medicineForm.strength} onChange={handleMedicineFormChange} />
                </div>
                <div className="form-group">
                  <label>Composition</label>
                  <input name="composition" value={medicineForm.composition} onChange={handleMedicineFormChange} />
                </div>
              </div>

              <div className="form-group">
                <label>Indications</label>
                <input name="indications" value={medicineForm.indications} onChange={handleMedicineFormChange} />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={medicineForm.description}
                  onChange={handleMedicineFormChange}
                  rows={3}
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                />
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  id="pharmacy_requires_prescription"
                  name="requires_prescription"
                  checked={medicineForm.requires_prescription}
                  onChange={handleMedicineFormChange}
                  style={{ width: 'auto' }}
                />
                <label htmlFor="pharmacy_requires_prescription" style={{ marginBottom: 0 }}>Requires Prescription</label>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button type="submit" className="btn btn-primary" disabled={medicineFormState.loading}>
                  {medicineFormState.loading ? 'Adding...' : 'Add Medicine'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddMedicineOpen(false)}>
                  Cancel
                </button>
              </div>

              {medicineFormState.error && <p className="error-text">{medicineFormState.error}</p>}
              {medicineFormState.success && <p className="success-text">{medicineFormState.success}</p>}
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PharmacyDashboard
