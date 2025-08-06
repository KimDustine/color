import ColorThief from 'color-thief-browser'

export default (context, inject) => {
  inject('colorThief', new ColorThief())
}
