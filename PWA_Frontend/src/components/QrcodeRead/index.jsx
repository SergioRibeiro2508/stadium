import React, { useRef, useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import styles from "./styles.module.scss";

function QrcodeRead({ setDataLogin }) {
  const [error, setError] = useState("");
  // o Scanner continua a ler enquanto o código está à frente da câmara:
  // só usamos a primeira leitura válida
  const doneRef = useRef(false);

  return (
    <div className={styles.qrCodeReader}>
      <Scanner
        onScan={(results) => {
          if (doneRef.current || !results || !results.length) return;

          let raw = results[0].rawValue || "";
          try {
            // o QrcodeCreate usa encodeURI, por isso é preciso descodificar
            raw = decodeURI(raw);
          } catch (e) {
            // já vinha descodificado
          }

          const [name, password] = raw.split("&&");
          if (!name || !password) {
            setError("Este QR code não é de login");
            return;
          }

          doneRef.current = true;
          setDataLogin({ name, password, isQrCode: true });
        }}
        onError={(err) => setError(err?.message || "Erro na câmara")}
        constraints={{ facingMode: "user" }}
        scanDelay={300}
      />
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}

export default QrcodeRead;
