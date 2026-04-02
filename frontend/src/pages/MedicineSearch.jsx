import { useState } from 'react'
import { medicineAPI, prescriptionAPI } from '../services/api'
import './MedicineSearch.css'

function MedicineSearch() {
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [userLocation, setUserLocation] = useState(null)
  const [uploadingPrescription, setUploadingPrescription] = useState(false)
  const [prescriptionResult, setPrescriptionResult] = useState(null)

  // Get user's current location
  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        },
        (error) => {
          setError('Failed to get your location. Please enable location services.')
        }
      )
    } else {
      setError('Geolocation is not supported by your browser.')
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!userLocation) {
      getUserLocation()
      setError('Please allow location access to search nearby pharmacies.')
      setLoading(false)
      return
    }

    try {
      const response = await medicineAPI.smartSearch({
        query: searchQuery,
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        max_distance_km: 10,
      })
      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'No medicines found matching your search.')
    } finally {
      setLoading(false)
    }
  }

  const handlePrescriptionUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) {
      return
    }

    setError('')
    setUploadingPrescription(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const response = await prescriptionAPI.upload(formData)
      setPrescriptionResult(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Prescription upload failed.')
    } finally {
      setUploadingPrescription(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Search Medicines</h1>
        <p>Find medicines in nearby pharmacies</p>
      </div>

      {!userLocation && (
        <div className="alert alert-info">
          <button onClick={getUserLocation} className="btn btn-secondary">
            Enable Location
          </button>
          <span> Allow location access to search nearbyapharmacies</span>
        </div>
      )}

      <div className="search-box">
        <form onSubmit={handleSearch}>
          <div className="search-input">
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <input
                type="text"
                placeholder="Enter brand, generic, symptom, or composition"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading || !userLocation}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
      </div>

      <div className="card prescription-card">
        <h3>Prescription Upload</h3>
        <p>Upload PDF/image for pharmacy verification and OCR medicine extraction.</p>
        <input
          type="file"
          accept=".pdf,image/*"
          onChange={handlePrescriptionUpload}
          disabled={uploadingPrescription}
        />
        {uploadingPrescription && <p>Uploading and extracting text...</p>}
        {prescriptionResult && (
          <div className="ocr-preview">
            <p><strong>Status:</strong> {prescriptionResult.prescription.status}</p>
            <p><strong>Prescription ID:</strong> {prescriptionResult.prescription.id}</p>
            <p><strong>Extracted candidates:</strong> {prescriptionResult.extracted_candidates?.join(', ') || 'None'}</p>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {results && results.medicine && (
        <div className="search-results">
          {results.corrected_query && (
            <div className="alert alert-info">
              Showing results for <strong>{results.corrected_query}</strong>
            </div>
          )}

          <div className="medicine-info card">
            <h2>{results.medicine.name}</h2>
            <p><strong>Generic Name:</strong> {results.medicine.generic_name}</p>
            <p><strong>Manufacturer:</strong> {results.medicine.manufacturer}</p>
            <p><strong>Strength:</strong> {results.medicine.strength}</p>
            <p><strong>Form:</strong> {results.medicine.dosage_form}</p>
            <p><strong>Match:</strong> {results.matched_field || 'related'}</p>
            <p><strong>Prescription Required:</strong> {results.medicine.requires_prescription ? 'Yes' : 'No'}</p>
            {results.medicine.description && <p>{results.medicine.description}</p>}
            {results.low_stock && <p className="low-stock">Low stock detected. Alternatives suggested below.</p>}
          </div>

          <h3>Available at {results.available_pharmacies.length} Pharmacies</h3>
          
          {results.available_pharmacies.length === 0 ? (
            <div className="card">
              <p>No pharmacies found with this medicine in stock within 10km radius.</p>
            </div>
          ) : (
            <div className="pharmacy-list">
              {results.available_pharmacies.map((item) => (
                <div key={item.id} className="pharmacy-card">
                  <div className="pharmacy-header">
                    <h4>{item.pharmacy.name}</h4>
                    <span className="distance-badge">{item.distance_km} km</span>
                  </div>
                  <div className="pharmacy-details">
                    <p><strong>Address:</strong> {item.pharmacy.address}</p>
                    <p><strong>Phone:</strong> {item.pharmacy.phone}</p>
                    <p><strong>Price:</strong> ₹{item.price.toFixed(2)}</p>
                    <p><strong>Available Quantity:</strong> {item.quantity}</p>
                    <p><strong>Status:</strong> {item.pharmacy.is_open ? 'Open' : 'Closed'}</p>
                  </div>
                  <button className="btn btn-primary">
                    Order Now
                  </button>
                </div>
              ))}
            </div>
          )}

          {results.alternatives?.length > 0 && (
            <div className="alternatives-section">
              <h3>Alternatives</h3>
              {results.alternatives.map((alternative) => (
                <div className="card" key={alternative.medicine.id}>
                  <h4>{alternative.medicine.name}</h4>
                  <p><strong>Generic:</strong> {alternative.medicine.generic_name}</p>
                  <p><strong>Reason:</strong> {alternative.reason}</p>
                  <p><strong>Available at:</strong> {alternative.available_pharmacies.length} pharmacies</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {results && !results.medicine && (
        <div className="card">
          <p>No direct medicine matched your query.</p>
        </div>
      )}
    </div>
  )
}

export default MedicineSearch
