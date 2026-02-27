require('./css/theme-switcher.css')

function ThemeSwitcher() {
  this.currentTheme = localStorage.getItem('theme') || 'default'
  this.init()
}

ThemeSwitcher.prototype.init = function() {
  this.applyTheme(this.currentTheme)
  this.render()
  this.bindEvents()
}

ThemeSwitcher.prototype.applyTheme = function(theme) {
  document.documentElement.setAttribute('data-theme', theme === 'default' ? '' : theme)
  localStorage.setItem('theme', theme)
  this.currentTheme = theme
}

ThemeSwitcher.prototype.render = function() {
  var html = `
    <div class="theme-switcher">
      <div class="theme-title">主题切换</div>
      <div class="theme-buttons">
        <button class="theme-btn ${this.currentTheme === 'default' ? 'active' : ''}" data-theme="default">默认</button>
        <button class="theme-btn ${this.currentTheme === 'pink' ? 'active' : ''}" data-theme="pink">粉色</button>
        <button class="theme-btn ${this.currentTheme === 'blue' ? 'active' : ''}" data-theme="blue">蓝色</button>
        <button class="theme-btn ${this.currentTheme === 'yellow' ? 'active' : ''}" data-theme="yellow">黄色</button>
      </div>
    </div>
  `
  
  var $switcher = $(html)
  $('body').append($switcher)
  this.$element = $switcher
}

ThemeSwitcher.prototype.bindEvents = function() {
  var self = this
  this.$element.find('.theme-btn').on('click', function() {
    var theme = $(this).data('theme')
    self.applyTheme(theme)
    self.$element.find('.theme-btn').removeClass('active')
    $(this).addClass('active')
  })
}

module.exports = ThemeSwitcher
