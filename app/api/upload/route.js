export default (req, res) => {
  const promise = new Promise((resolve, reject) => {
    const form = new formidable.IncomingForm()

    form.parse(req, (err, fields, files) => {
      if (err) reject(err)
      resolve({ fields, files })
    })
  })

  return promise.then(({ fields, files }) => {
    res.status(200).json({ fields, files })
  })
}
