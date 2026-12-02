import { useState } from "react";
import { useForm } from "react-hook-form";
import { Container, Row, Col } from "reactstrap";
import { Navigate } from "react-router-dom";
import styles from "./styles.module.scss";
import { registerUser } from "../../services/api/auth";
import { notifyAuthChange } from "../../services/api/config";

const RegisterPage = () => {
  const { register, handleSubmit } = useForm();
  const [roles, setRoles] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setLoading] = useState(false);

  const onSubmit = (formData) => {
    setError("");
    setLoading(true);
    registerUser({
      ...formData,
      age: formData.age ? Number(formData.age) : undefined,
    })
      .then((response) => {
        if (response.auth) {
          notifyAuthChange();
          setRoles(response.role || []);
        } else {
          setError(response.message || "Não foi possível criar a conta");
        }
      })
      .catch(() => setError("Não foi possível ligar ao servidor"))
      .finally(() => setLoading(false));
  };

  if (roles) {
    return <Navigate to={roles.includes("admin") ? "/admin" : "/user"} replace={true} />;
  }

  return (
    <Container>
      <Row className={styles.row}>
        <Col className={styles.column}>
          <h2>Register</h2>
          <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="reg-name">Name:</label>
              <input id="reg-name" required {...register("name")} />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="reg-email">Email:</label>
              <input id="reg-email" type="email" required {...register("email")} />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="reg-password">Password:</label>
              <input id="reg-password" type="password" required minLength={4} {...register("password")} />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="reg-age">Age:</label>
              <input id="reg-age" type="number" min={0} {...register("age")} />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="reg-address">Address:</label>
              <input id="reg-address" required {...register("address")} />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="reg-country">Country:</label>
              <input id="reg-country" required {...register("country")} />
            </div>
            <div className={styles.field}>
              <label className={styles.checkbox}>
                <input type="checkbox" {...register("isAdmin")} /> Conta de admin (só se ainda não existir nenhum)
              </label>
            </div>
            <input className="submit" type="submit" value={isLoading ? "A criar..." : "Register"} disabled={isLoading} />
          </form>
          {error && <p className={styles.error}>{error}</p>}
        </Col>
      </Row>
    </Container>
  );
};

export default RegisterPage;
