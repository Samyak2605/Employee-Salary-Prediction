import { useState } from "react"

type ModalAction = "add" | "remove" | "verify" | "unverify" | null

export const useModalActions = () => {
  const [modalOpen, setModalOpen] = useState(false)
  const [modalAction, setModalAction] = useState<ModalAction>(null)
  const [modalPayload, setModalPayload] = useState<string[]>([])

  const openModal = (action: ModalAction, payload: string[]) => {
    setModalAction(action)
    setModalPayload(payload)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setModalAction(null)
    setModalPayload([])
  }

  return {
    modalOpen,
    modalAction,
    modalPayload,
    openModal,
    closeModal,
    setModalOpen,
  }
}

// remove redundant exports