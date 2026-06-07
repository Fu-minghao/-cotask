import { useEffect, useRef, useCallback, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
  /** 标题栏可拖拽移动 */
  draggable?: boolean
}

export default function Modal({ open, onClose, title, children, className, draggable }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const startPos = useRef({ x: 0, y: 0 })
  const offset = useRef({ x: 0, y: 0 })

  // 关闭时重置位置
  useEffect(() => {
    if (!open) {
      offset.current = { x: 0, y: 0 }
      if (modalRef.current) {
        modalRef.current.style.transform = 'translate(-50%, -50%)'
      }
    }
  }, [open])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!draggable) return
    dragging.current = true
    startPos.current = { x: e.clientX, y: e.clientY }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }, [draggable])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current || !modalRef.current) return
    const dx = e.clientX - startPos.current.x
    const dy = e.clientY - startPos.current.y
    const newX = offset.current.x + dx
    const newY = offset.current.y + dy
    modalRef.current.style.transform = `translate(calc(-50% + ${newX}px), calc(-50% + ${newY}px))`
  }, [])

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return
    dragging.current = false
    const dx = e.clientX - startPos.current.x
    const dy = e.clientY - startPos.current.y
    offset.current = {
      x: offset.current.x + dx,
      y: offset.current.y + dy,
    }
  }, [])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={cn(
              'fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2',
              'w-full max-w-md bg-white rounded-2xl shadow-xl p-6',
              className,
            )}
          >
            {title && (
              <h2
                className={cn(
                  'text-lg font-bold text-text-primary mb-4',
                  draggable && 'cursor-grab active:cursor-grabbing select-none',
                )}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
              >
                {title}
              </h2>
            )}
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
