import { useAppSelector } from '../hooks/redux'

const Toast = () => {
  const text = useAppSelector((state) => state.toast.text)
  return (
    <div role="status" className={`toast${text ? ' on' : ''}`}>
      {text}
    </div>
  )
}

export default Toast
