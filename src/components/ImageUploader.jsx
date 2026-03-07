import { useRef, useState } from 'react'
import './ImageUploader.css'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 10 * 1024 * 1024

export default function ImageUploader({ onImage }) {
  const fileRef = useRef()
  const cameraRef = useRef()
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState(null)

  function validate(file) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('JPEG, PNG, WEBP 파일만 지원합니다.')
      return false
    }
    if (file.size > MAX_SIZE) {
      setError('파일 크기는 10MB 이하여야 합니다.')
      return false
    }
    setError(null)
    return true
  }

  function processFile(file) {
    if (!validate(file)) return
    const reader = new FileReader()
    reader.onload = (e) => onImage(e.target.result)
    reader.readAsDataURL(file)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }

  function handleChange(e) {
    const file = e.target.files[0]
    if (file) processFile(file)
    e.target.value = ''
  }

  return (
    <div
      className={`uploader ${dragging ? 'dragging' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => fileRef.current.click()}
    >
      <div className="uploader-icon">🥦</div>
      <p className="uploader-title">사진을 드래그하거나 클릭하여 업로드</p>
      <p className="uploader-sub">JPEG · PNG · WEBP · 최대 10MB</p>

      <div className="uploader-buttons" onClick={(e) => e.stopPropagation()}>
        <button className="btn-upload" onClick={() => fileRef.current.click()}>
          📁 파일 선택
        </button>
        <button className="btn-camera" onClick={() => cameraRef.current.click()}>
          📷 카메라
        </button>
      </div>

      {error && <p className="uploader-error">{error}</p>}

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        hidden
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleChange}
        hidden
      />
    </div>
  )
}
