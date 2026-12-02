import { useForm } from "react-hook-form";
import { Row } from "reactstrap";
import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import _ from "lodash";
import styles from "./styles.module.scss";
import { login } from "../../services/api/auth";
import { notifyAuthChange } from "../../services/api/config";

const LoginForm = ({ title, role, data }) => {
  const { register, handleSubmit } = useForm();
  const [roles, setRoles] = useState(null);
  const [error, setError] = useState("");

  const authenticate = (formData) => {
    setError("");
    login(formData)
      .then((response) => {
        if (response.auth) {
          notifyAuthChange();
          setRoles(response.role || []);
        } else {
          setError(response.message || "Login falhou");
        }
      })
      .catch((err) => {
        console.error("Error:", err);
        setError("Não foi possível ligar ao servidor");
      });
  };

  useEffect(() => {
    if (!_.isEmpty(data)) {
      authenticate(data);
    }
  }, [data]);

  if (roles) {
    // vai para a página certa conforme o tipo de conta, não conforme o formulário usado
    return roles.includes("admin") ? (
      <Navigate to="/admin" replace={true} />
    ) : (
      <Navigate to="/user" replace={true} />
    );
  }

  return (
    <Row align="middle" justify="center">
      <div className={styles.loginForm}>
        <h2>{title}</h2>
        <form className={styles.formLogin} onSubmit={handleSubmit(authenticate)}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={`${role}-name`}>Name:</label>
            <input id={`${role}-name`} required {...register("name")} />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={`${role}-password`}>Password:</label>
            <input
              id={`${role}-password`}
              type="password"
              required
              {...register("password")}
            />
          </div>
          <input className="submit" type="submit" />
        </form>
        {error && <p className={styles.error}>{error}</p>}
      </div>
    </Row>
  );
};

export default LoginForm;
