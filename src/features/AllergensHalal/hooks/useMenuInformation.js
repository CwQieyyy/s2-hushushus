
import { useCallback, useEffect, useState } from 'react'
import {
  getMenuInformation,
  saveMenuInformation,
} from '../services/allergenHalalService.js'

export function useMenuInformation(menuItemId) {
  const [information, setInformation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadInformation = useCallback(async () => {
    if (!menuItemId) {
      setInformation(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const data = await getMenuInformation(menuItemId)
      setInformation(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [menuItemId])

  useEffect(() => {
    loadInformation()
  }, [loadInformation])

  async function saveInformation(data) {
    try {
      setError(null)
      const savedData = await saveMenuInformation(data)
      setInformation(savedData)
      return savedData
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  return {
    information,
    loading,
    error,
    saveInformation,
    reload: loadInformation,
  }
}
