// A foto é guardada na própria base de dados como data URL (base64).
// O disco do Render não é permanente, por isso ficheiros em images/ perdiam-se a cada deploy.
module.exports = async (req) => {
  const imgdata = req.body && req.body.base64image;

  if (!imgdata || typeof imgdata !== "string") {
    throw new Error("Sem foto");
  }

  return imgdata.startsWith("data:")
    ? imgdata
    : `data:image/jpeg;base64,${imgdata}`;
};
