import { useState, useEffect } from 'react'
import './App.css'
import axios from 'axios'

const API_URL = 'http://127.0.0.1:8000'

function App() {
  const [pets, setPets] = useState([])
  const [formData, setFormData] = useState({
    pet_name: '',
    pet_type: 'Dog',
    visit_date: '',
    vet_name: '',
    diagnosis: ''
  })
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("All")


  // Fetch pets when component loads
  useEffect(() => {
    fetchPets()
  }, [])

  const fetchPets = async () => {
    try {
      const response = await axios.get(`${API_URL}/pets`)
      setPets(response.data)
    } catch (error) {
      console.error('Error fetching pets:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if(isEditing){
        await axios.patch(`${API_URL}/pets/${editId}`, formData)
      } else {
        await axios.post(`${API_URL}/pets`, formData)
      }

      setFormData({
        pet_name: '',
        pet_type: 'Dog',
        visit_date: '',
        vet_name: '',
        diagnosis: ''
      })
      setIsEditing(false)
      setEditId(null)

      fetchPets()
    } catch (error) {
      console.error('Error adding pet:', error)
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/pets/${id}`)
      fetchPets()
    } catch (error) {
      console.error('Error deleting pet:', error)
    }
  }

  const handleEdit = (pet) => {
    setIsEditing(true)
    setEditId(pet.id)

    setFormData({
      pet_name: pet.pet_name,
      pet_type: pet.pet_type,
      visit_date: pet.visit_date,
      vet_name: pet.vet_name,
      diagnosis: pet.diagnosis
    })

  // window.scrollTo({ top: 0, behavior: "smooth" })
}

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditId(null)

    setFormData({
      pet_name: '',
      pet_type: 'Dog',
      visit_date: '',
      vet_name: '',
      diagnosis: ''
    })
    } 
  
  const filteredPets = pets.filter((pet) => {
    const matchesSearch = pet.pet_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "All" || pet.pet_type === filterType

    return matchesSearch && matchesType
  })


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="container">
      <header>
        <h1>🐾 Pet Health Tracker</h1>
        <p>Manage your pet's medical records</p>
      </header>

      <div className="form-section">
        <h2>{isEditing ? "Edit Pet Record" : "Add New Pet Record"}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="pet_name"
            placeholder="Pet Name"
            value={formData.pet_name}
            onChange={handleChange}
            required
          />
          
          <select
            name="pet_type"
            value={formData.pet_type}
            onChange={handleChange}
            required
          >
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
            <option value="Bird">Bird</option>
            <option value="Other">Other</option>
          </select>

          <input
            type="date"
            name="visit_date"
            value={formData.visit_date}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="vet_name"
            placeholder="Vet Name"
            value={formData.vet_name}
            onChange={handleChange}
            required
          />

          <textarea
            name="diagnosis"
            placeholder="Diagnosis / Notes"
            value={formData.diagnosis}
            onChange={handleChange}
            required
          />

          <button type="submit">
            {isEditing ? "Update Record" : "Add Record"}
          </button>

          {isEditing && (
            <button type="button" className="cancel-btn" onClick={handleCancelEdit}>
              Cancel Edit
            </button>
        )}

        </form>
      </div>

      <div className="records-section">
        <h2>Pet Health Records ({filteredPets.length})</h2>
        <div className="filters">
          <input
            type="text"
            placeholder="Search by pet name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
            <option value="Bird">Bird</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {filteredPets.length === 0 ? (
          <p className="no-records">No records yet. Add your first pet record above!</p>
        ) : (
          <div className="records-grid">
            {filteredPets.map((pet) => (
              <div key={pet.id} className="pet-card">
                <div className="pet-header">
                  <h3>{pet.pet_type === 'Dog' ? '🐕' : pet.pet_type === 'Cat' ? '🐈' : '🐾'} {pet.pet_name}</h3>
                  <div className="card-actions">
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(pet)}
                    >
                      Edit
                    </button>

                    <button 
                      className="delete-btn"
                      onClick={() => handleDelete(pet.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div className="pet-details">
                  <p><strong>Type:</strong> {pet.pet_type}</p>
                  <p><strong>Visit Date:</strong> {pet.visit_date}</p>
                  <p><strong>Vet:</strong> {pet.vet_name}</p>
                  <p><strong>Diagnosis:</strong> {pet.diagnosis}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App