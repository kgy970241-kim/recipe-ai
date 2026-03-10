import { useRef, useState } from 'react'
import './ImageUploader.css'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 10 * 1024 * 1024

export default function ImageUploader({ onImage }) {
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

  function handleChange(e) {
    const file = e.target.files[0]
    if (file) processFile(file)
    e.target.value = ''
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }

  return (
    <div
      className={`uploader ${dragging ? 'dragging' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div className="uploader-icon">🥦</div>
      <p className="uploader-title">식재료 사진을 올려주세요</p>
      <p className="uploader-sub">JPEG · PNG · WEBP · 최대 10MB</p>

      <div className="uploader-buttons">
        {/* 카메라 — capture로 바로 카메라 실행 */}
        <label className="btn-camera" htmlFor="camera-input">
          📷 카메라 촬영
        </label>
        <input
          id="camera-input"
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleChange}
          hidden
        />

        {/* 갤러리 / 파일 선택 */}
        <label className="btn-upload" htmlFor="file-input">
          🖼 갤러리
        </label>
        <input
          id="file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          hidden
        />
      </div>

      {error && <p className="uploader-error">{error}</p>}
    </div>
  )
}
