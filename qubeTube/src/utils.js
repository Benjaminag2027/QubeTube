const dateAgo = (upload) => {
    const date = new Date()

    if (date.getUTCFullYear() > upload.year) {
      return `${date.getUTCFullYear() - upload.year} year${((date.getUTCFullYear() - upload.year) >= 2) ? 's' : ''} ago`
    }

    if (date.getUTCMonth() > upload.month) {
      return `${date.getUTCMonth() - upload.month} month${((date.getUTCMonth() - upload.month) >= 2) ? 's' : ''} ago`
    }

    if (date.getUTCDate() > upload.day) {
      return `${date.getUTCDate() - upload.day} day${((date.getUTCDate() - upload.day) >= 2) ? 's' : ''} ago`
    }

    if (date.getUTCHours() > upload.hour) {
      return `${date.getUTCHours() - upload.hour} hour${((date.getUTCHours() - upload.hour) >= 2) ? 's' : ''} ago`
    }

    if (date.getUTCMinutes() > upload.minute) {
      return `${date.getUTCMinutes() - upload.minute} minute${((date.getUTCMinutes() - upload.minute) >= 2) ? 's' : ''} ago`
    }

    return `${date.getUTCSeconds() - upload.second} second${((date.getUTCSeconds() - upload.second) >= 2) ? 's' : ''} ago`
}

const getAverageColor = (imgSrc) => {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      canvas.width = 50
      canvas.height = 50
      ctx.drawImage(img, 0, 0, 50, 50)

      const { data } = ctx.getImageData(0, 0, 50, 50)

      let r = 0
      let g = 0
      let b = 0

      for (let i = 0; i < data.length; i += 4) {
        r += data[i]
        g += data[i + 1]
        b += data[i + 2]
      }

      const pixels = data.length / 4
      resolve(`rgb(${Math.round(r / pixels)}, ${Math.round(g / pixels)}, ${Math.round(b / pixels)})`)
    }

    img.src = imgSrc
  })
}

export default { 
  dateAgo: dateAgo,
  getAverageColor: getAverageColor
}