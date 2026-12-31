import { useContext } from 'react'
import { EasyOrderingContext } from './easy-ordering-context.js'

export function useEasyOrdering() {
  const context = useContext(EasyOrderingContext)
  if (!context) {
    throw new Error('useEasyOrdering must be used inside <EasyOrderingProvider>')
  }
  return context
}
