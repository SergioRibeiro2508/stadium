import { useCallback, useState } from "react";
import { me } from "../../../services/api/auth";

export const useAuth = () => {
  const [isValidLogin, setValidLogin] = useState(false);
  const [roles, setRoles] = useState([]);
  const [isFetching, setFeching] = useState(true);

  const hasLogin = useCallback(() => {
    setFeching(true);
    me()
      .then((response) => {
        setValidLogin(Boolean(response.auth));
        setRoles(response.decoded || []);
      })
      .catch(() => {
        setValidLogin(false);
        setRoles([]);
      })
      .finally(() => {
        setFeching(false);
      });
  }, []);

  return {
    isValidLogin,
    roles,
    hasLogin,
    isFetching,
  };
};
