require('./css/sidebar.css')
var html = require('./tmpl/sidebar.html')

var defaultText = '这是由js生成的一句话。'

function Sidebar() {
  this.$sidebar = null
  this.$trigger = null
  this.init()
}

Sidebar.prototype = {
  init: function() {
    var self = this
    this.$sidebar = $(html).clone()
    $('body').append(this.$sidebar)
    
    this.$trigger = $('#sidebarTrigger')
    this.bindEvents()
    this.loadSavedData()
    this.loadHistory()
  },
  
  bindEvents: function() {
    var self = this
    
    this.$trigger.on('click', function() {
      self.open()
    })
    
    this.$sidebar.find('#sidebarToggle').on('click', function() {
      self.close()
    })
    
    this.$sidebar.find('.theme-btn').on('click', function() {
      var theme = $(this).data('theme')
      self.setTheme(theme, true)
    })
    
    this.$sidebar.find('#applyTextBtn').on('click', function() {
      var text = self.$sidebar.find('#textInput').val()
      if (text) {
        self.applyText(text)
      }
    })
    
    this.$sidebar.find('#applyPageImageBtn').on('click', function() {
      var fileInput = self.$sidebar.find('#pageImageInput')[0]
      if (fileInput.files.length > 0) {
        self.applyPageImage(fileInput.files[0])
      }
    })
    
    this.$sidebar.find('#applyDialogImageBtn').on('click', function() {
      var fileInput = self.$sidebar.find('#dialogImageInput')[0]
      if (fileInput.files.length > 0) {
        self.applyDialogImage(fileInput.files[0])
      }
    })
    
    this.$sidebar.find('#clearHistoryBtn').on('click', function() {
      self.clearHistory()
    })
  },
  
  open: function() {
    this.$sidebar.addClass('open')
    this.$trigger.addClass('hidden')
  },
  
  close: function() {
    this.$sidebar.removeClass('open')
    this.$trigger.removeClass('hidden')
  },
  
  getCurrentSnapshot: function() {
    return {
      theme: localStorage.getItem('theme') || 'default',
      text: localStorage.getItem('customText') || '',
      pageImage: localStorage.getItem('customPageImage') || '',
      dialogImage: localStorage.getItem('customDialogImage') || ''
    }
  },
  
  setTheme: function(theme, saveHistory) {
    if (theme === 'default') {
      $('html').removeAttr('data-theme')
    } else {
      $('html').attr('data-theme', theme)
    }
    
    this.$sidebar.find('.theme-btn').removeClass('active')
    this.$sidebar.find('.theme-btn[data-theme="' + theme + '"]').addClass('active')
    
    localStorage.setItem('theme', theme)
    
    if (saveHistory) {
      this.saveSnapshotToHistory('主题切换: ' + this.getThemeName(theme))
    }
  },
  
  getThemeName: function(theme) {
    var names = {
      'default': '默认',
      'pink': '粉色系',
      'blue': '蓝色系',
      'yellow': '黄色系'
    }
    return names[theme] || theme
  },
  
  applyText: function(text) {
    $('.text').text(text)
    localStorage.setItem('customText', text)
    this.$sidebar.find('#textInput').val(text)
    this.saveSnapshotToHistory('文字修改')
  },
  
  applyPageImage: function(file) {
    var self = this
    var reader = new FileReader()
    reader.onload = function(e) {
      var dataUrl = e.target.result
      $('.img img').attr('src', dataUrl)
      localStorage.setItem('customPageImage', dataUrl)
      self.saveSnapshotToHistory('页面图片修改')
    }
    reader.readAsDataURL(file)
  },
  
  applyDialogImage: function(file) {
    var self = this
    var reader = new FileReader()
    reader.onload = function(e) {
      var dataUrl = e.target.result
      localStorage.setItem('customDialogImage', dataUrl)
      self.saveSnapshotToHistory('弹窗图片修改')
    }
    reader.readAsDataURL(file)
  },
  
  saveSnapshotToHistory: function(action) {
    var history = JSON.parse(localStorage.getItem('modifyHistory') || '[]')
    var snapshot = this.getCurrentSnapshot()
    snapshot.time = new Date().toLocaleString()
    snapshot.action = action
    history.unshift(snapshot)
    if (history.length > 20) {
      history = history.slice(0, 20)
    }
    localStorage.setItem('modifyHistory', JSON.stringify(history))
    this.loadHistory()
  },
  
  loadHistory: function() {
    var self = this
    var history = JSON.parse(localStorage.getItem('modifyHistory') || '[]')
    var $list = this.$sidebar.find('#historyList')
    
    if (history.length === 0) {
      $list.html('<p class="no-history">暂无修改记录</p>')
      return
    }
    
    var htmlStr = ''
    history.forEach(function(record, index) {
      var action = record.action || '修改'
      var themeName = self.getThemeName(record.theme || 'default')
      var textPreview = record.text ? (record.text.length > 10 ? record.text.substring(0, 10) + '...' : record.text) : '默认文字'
      var hasPageImg = record.pageImage ? '有' : '无'
      var hasDialogImg = record.dialogImage ? '有' : '无'
      
      htmlStr += '<div class="history-item" data-index="' + index + '">' +
        '<div class="history-item-time">' + record.time + '</div>' +
        '<div class="history-item-content">' + action + '</div>' +
        '<div class="history-item-detail">主题: ' + themeName + ' | 文字: ' + textPreview + '</div>' +
        '<div class="history-item-detail">页面图片: ' + hasPageImg + ' | 弹窗图片: ' + hasDialogImg + '</div>' +
        '</div>'
    })
    $list.html(htmlStr)
    
    $list.find('.history-item').on('click', function() {
      var index = $(this).data('index')
      self.applySnapshot(history[index])
    })
  },
  
  applySnapshot: function(snapshot) {
    var self = this
    
    // 恢复主题
    if (snapshot.theme) {
      if (snapshot.theme === 'default') {
        $('html').removeAttr('data-theme')
      } else {
        $('html').attr('data-theme', snapshot.theme)
      }
      this.$sidebar.find('.theme-btn').removeClass('active')
      this.$sidebar.find('.theme-btn[data-theme="' + snapshot.theme + '"]').addClass('active')
      localStorage.setItem('theme', snapshot.theme)
    }
    
    // 恢复文字
    if (snapshot.text) {
      $('.text').text(snapshot.text)
      this.$sidebar.find('#textInput').val(snapshot.text)
      localStorage.setItem('customText', snapshot.text)
    } else {
      $('.text').text(defaultText)
      this.$sidebar.find('#textInput').val('')
      localStorage.removeItem('customText')
    }
    
    // 恢复页面图片
    if (snapshot.pageImage) {
      $('.img img').attr('src', snapshot.pageImage)
      localStorage.setItem('customPageImage', snapshot.pageImage)
    } else {
      localStorage.removeItem('customPageImage')
      location.reload()
      return
    }
    
    // 恢复弹窗图片
    if (snapshot.dialogImage) {
      localStorage.setItem('customDialogImage', snapshot.dialogImage)
    } else {
      localStorage.removeItem('customDialogImage')
    }
  },
  
  clearHistory: function() {
    localStorage.removeItem('modifyHistory')
    this.loadHistory()
  },
  
  loadSavedData: function() {
    var theme = localStorage.getItem('theme')
    if (theme) {
      this.setTheme(theme, false)
    }
    
    var customText = localStorage.getItem('customText')
    if (customText) {
      $('.text').text(customText)
      this.$sidebar.find('#textInput').val(customText)
    }
    
    var customPageImage = localStorage.getItem('customPageImage')
    if (customPageImage) {
      $('.img img').attr('src', customPageImage)
    }
  }
}

module.exports = Sidebar
