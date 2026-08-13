import { useEffect, useRef, useState } from 'react'

const Slider = ({ className, min = 0, max = 1, step = 0.01, value = 0.5, onChange }) => {
  const railRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const clamp = (n, minValue, maxValue) => Math.min(Math.max(n, minValue), maxValue)

  const valueToPercent = () => {
    if (max === min) return 0
    return ((value - min) / (max - min)) * 100
  }

  const updateValueFromClientX = (clientX) => {
    const rail = railRef.current
    if (!rail || typeof onChange !== 'function') return

    const rect = rail.getBoundingClientRect()
    const raw = (clientX - rect.left) / rect.width
    const clamped = clamp(raw, 0, 1)

    const stepCount = Math.round((max - min) / step)
    const stepped = Math.round(clamped * stepCount) * step + min
    const newValue = clamp(stepped, min, max)

    onChange({ target: { value: newValue } })
  }

  const handleMouseDown = (event) => {
    event.preventDefault()
    setDragging(true)
    updateValueFromClientX(event.clientX)
  }

  useEffect(() => {
    if (!dragging) return

    const handleMouseMove = (event) => {
      updateValueFromClientX(event.clientX)
    }

    const handleMouseUp = () => {
      setDragging(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [dragging, min, max, step, onChange])

  const percent = valueToPercent()

  return (
    <div className={className}>
      <div ref={railRef} className="rail" onMouseDown={handleMouseDown}>
        <div className="lower" style={{ '--value': `${percent}%` }} />
        <div className="upper" style={{ '--value': `${percent}%` }} />
        <div className="knob" style={{ '--value': `${percent}%` }} onMouseDown={handleMouseDown} />
      </div>
    </div>
  )
}

export default Slider