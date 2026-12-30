export interface NewLogin {
  email: string
  password: string
}

/** Shows a temporary password. It is only kept in this browser tab, never stored or sent back. */
const Handover = ({ email, password }: NewLogin) => (
  <p className="handover" role="status">
    Give this to them privately: <b>{email}</b>, password <b>{password}</b>. It is shown only once, and they
    choose their own when they sign in.
  </p>
)

export default Handover
