import { createContext, useState, useEffect } from 'react'
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  onSnapshot,
  orderBy,
  serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'

export const ApplicationsContext = createContext()

export const ApplicationsProvider = ({ children }) => {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(
      collection(db, 'applications'),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const apps = []
        snapshot.forEach((doc) => {
          apps.push({ id: doc.id, ...doc.data() })
        })
        setApplications(apps)
        setLoading(false)
      },
      (error) => {
        console.error('Error fetching applications:', error)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [])

  const addApplication = async (applicationData) => {
    const docRef = await addDoc(collection(db, 'applications'), {
      ...applicationData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })

    return docRef.id
  }

  const updateApplication = async (id, applicationData) => {
    const docRef = doc(db, 'applications', id)
    await updateDoc(docRef, {
      ...applicationData,
      updatedAt: serverTimestamp()
    })
  }

  const deleteApplication = async (id) => {
    const docRef = doc(db, 'applications', id)
    await deleteDoc(docRef)
  }

  const value = {
    applications,
    loading,
    addApplication,
    updateApplication,
    deleteApplication
  }

  return (
    <ApplicationsContext.Provider value={value}>
      {children}
    </ApplicationsContext.Provider>
  )
}

