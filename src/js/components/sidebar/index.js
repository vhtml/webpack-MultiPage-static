require('./sidebar.css')

var STORAGE_KEY = 'page_custom_data'
var HISTORY_KEY = 'page_history'
var THEME_KEY = 'page_theme'

var pageDefaultImg = require('../../../img/4.png')
var dialogDefaultImg = require('../dialog/img/1.png')

var defaultData = {
  text: '这是由js生成的一句话。',
  pageImg: pageDefaultImg,
  dialogImg: dialogDefaultImg,
  theme: 'default'
}

var currentData = JSON.parse(JSON.stringify(defaultData))
var history = []
var tempPageImg = null
var tempDialogImg = null

function loadFromStorage() {
  var saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    try {
      var data = JSON.parse(saved)
      currentData = data
      if (!currentData.pageImg) currentData.pageImg = pageDefaultImg
      if (!currentData.dialogImg) currentData.dialogImg = dialogDefaultImg
    } catch (e) {
      currentData = JSON.parse(JSON.stringify(defaultData))
    }
  }
  
  var savedHistory = localStorage.getItem(HISTORY_KEY)
  if (savedHistory) {
    try {
      history = JSON.parse(savedHistory)
    } catch (e) {
      history = []
    }
  }
  
  var savedTheme = localStorage.getItem(THEME_KEY)
  if (savedTheme) {
    currentData.theme = savedTheme
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(currentData))
}

function saveToHistory() {
  var record = {
    id: Date.now(),
    time: new Date().toLocaleString(),
    data: JSON.parse(JSON.stringify(currentData))
  }
  history.unshift(record)
  if (history.length > 20) {
    history.pop()
  }
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
}

function setTheme(theme, saveToHistoryFlag) {
  $('body').removeClass('theme-pink theme-blue theme-yellow')
  if (theme !== 'default') {
    $('body').addClass('theme-' + theme)
  }
  $('.theme-btn').removeClass('active')
  $('.theme-btn[data-theme="' + theme + '"]').addClass('active')
  localStorage.setItem(THEME_KEY, theme)
  currentData.theme = theme
  saveToStorage()
  if (saveToHistoryFlag !== false) {
    saveToHistory()
    renderHistory()
  }
}

function createThemeButtons() {
  var html = '<div class="theme-btn-group">' +
    '<button class="theme-btn theme-btn-default active" data-theme="default" title="默认主题"></button>' +
    '<button class="theme-btn theme-btn-pink" data-theme="pink" title="粉色主题"></button>' +
    '<button class="theme-btn theme-btn-blue" data-theme="blue" title="蓝色主题"></button>' +
    '<button class="theme-btn theme-btn-yellow" data-theme="yellow" title="黄色主题"></button>' +
  '</div>'
  $('body').prepend(html)
  
  $('.theme-btn').on('click', function() {
    var theme = $(this).data('theme')
    setTheme(theme)
  })
}

function createSidebar() {
  var html = '<button class="sidebar-toggle">◀</button>' +
  '<div class="sidebar">' +
    '<div class="sidebar-header">' +
      '<h2>页面设置</h2>' +
      '<button class="sidebar-close">×</button>' +
    '</div>' +
    '<div class="sidebar-section">' +
      '<h3>修改文字内容</h3>' +
      '<input type="text" id="textInput" placeholder="输入新的文字内容">' +
      '<button class="sidebar-btn" id="saveTextBtn">应用文字</button>' +
    '</div>' +
    '<div class="sidebar-section">' +
      '<h3>修改页面图片</h3>' +
      '<img class="preview-img" id="pageImgPreview" src="' + currentData.pageImg + '" />' +
      '<button class="sidebar-btn file-input-wrapper">选择图片' +
        '<input type="file" id="pageImgInput" accept="image/*">' +
      '</button>' +
      '<button class="sidebar-btn" id="savePageImgBtn">应用页面图片</button>' +
    '</div>' +
    '<div class="sidebar-section">' +
      '<h3>修改弹窗图片</h3>' +
      '<img class="preview-img" id="dialogImgPreview" src="' + currentData.dialogImg + '" />' +
      '<button class="sidebar-btn file-input-wrapper">选择图片' +
        '<input type="file" id="dialogImgInput" accept="image/*">' +
      '</button>' +
      '<button class="sidebar-btn" id="saveDialogImgBtn">应用弹窗图片</button>' +
    '</div>' +
    '<div class="sidebar-section">' +
      '<h3>历史记录</h3>' +
      '<div class="history-actions">' +
        '<button class="sidebar-btn" id="restoreDefaultBtn">恢复默认</button>' +
      '</div>' +
      '<div class="history-list" id="historyList"></div>' +
    '</div>' +
  '</div>'
  
  $('body').append(html)
  
  function closeSidebar() {
    $('.sidebar').removeClass('open')
    $('.sidebar-toggle').text('◀')
  }
  
  $('.sidebar-toggle').on('click', function() {
    if ($('.sidebar').hasClass('open')) {
      closeSidebar()
    } else {
      $('.sidebar').addClass('open')
      $('.sidebar-toggle').text('▶')
    }
  })
  
  $('.sidebar-close').on('click', function() {
    closeSidebar()
  })
  
  $('#textInput').val(currentData.text)
  
  $('#saveTextBtn').on('click', function() {
    var newText = $('#textInput').val()
    if (newText) {
      currentData.text = newText
      $('.text').text(newText)
      saveToStorage()
      saveToHistory()
      renderHistory()
      alert('文字已保存！')
    }
  })
  
  $('#pageImgInput').on('change', function(e) {
    var file = e.target.files[0]
    if (file) {
      var reader = new FileReader()
      reader.onload = function(ev) {
        tempPageImg = ev.target.result
        $('#pageImgPreview').attr('src', tempPageImg)
      }
      reader.readAsDataURL(file)
    }
  })
  
  $('#savePageImgBtn').on('click', function() {
    if (tempPageImg) {
      currentData.pageImg = tempPageImg
      $('.g-bd .img img').attr('src', tempPageImg)
      saveToStorage()
      saveToHistory()
      renderHistory()
      tempPageImg = null
      alert('页面图片已保存！')
    } else {
      alert('请先选择图片！')
    }
  })
  
  $('#dialogImgInput').on('change', function(e) {
    var file = e.target.files[0]
    if (file) {
      var reader = new FileReader()
      reader.onload = function(ev) {
        tempDialogImg = ev.target.result
        $('#dialogImgPreview').attr('src', tempDialogImg)
      }
      reader.readAsDataURL(file)
    }
  })
  
  $('#saveDialogImgBtn').on('click', function() {
    if (tempDialogImg) {
      currentData.dialogImg = tempDialogImg
      saveToStorage()
      saveToHistory()
      renderHistory()
      tempDialogImg = null
      alert('弹窗图片已保存！')
    } else {
      alert('请先选择图片！')
    }
  })
  
  $('#restoreDefaultBtn').on('click', function() {
    if (confirm('确定要恢复默认设置吗？这将清除所有自定义修改。')) {
      currentData = JSON.parse(JSON.stringify(defaultData))
      saveToStorage()
      applyCurrentData()
      history = []
      localStorage.setItem(HISTORY_KEY, '[]')
      renderHistory()
      setTheme('default', false)
      alert('已恢复默认设置！')
    }
  })
}

function renderHistory() {
  var html = ''
  var themeNames = {
    'default': '默认',
    'pink': '粉色',
    'blue': '蓝色',
    'yellow': '黄色'
  }
  for (var i = 0; i < history.length; i++) {
    var item = history[i]
    var textPreview = item.data.text ? item.data.text.substring(0, 15) : '默认'
    if (item.data.text && item.data.text.length > 15) textPreview += '...'
    var themeName = themeNames[item.data.theme] || '默认'
    html += '<div class="history-item" data-id="' + item.id + '">' +
      '<div><strong>版本 ' + (i + 1) + '</strong> - ' + item.time + '</div>' +
      '<div style="font-size:11px;color:#999;margin-top:4px;">文字: ' + textPreview + ' | 主题: ' + themeName + '</div>' +
    '</div>'
  }
  $('#historyList').html(html)
  
  $('.history-item').on('click', function() {
    var id = $(this).data('id')
    restoreFromHistory(id)
  })
}

function restoreFromHistory(id) {
  for (var i = 0; i < history.length; i++) {
    if (history[i].id === id) {
      currentData = JSON.parse(JSON.stringify(history[i].data))
      saveToStorage()
      applyCurrentData()
      setTheme(currentData.theme, false)
      alert('已恢复到版本 ' + (i + 1) + '！')
      break
    }
  }
}

function applyCurrentData() {
  $('.text').text(currentData.text)
  $('.g-bd .img img').attr('src', currentData.pageImg)
  $('#textInput').val(currentData.text)
  $('#pageImgPreview').attr('src', currentData.pageImg)
  $('#dialogImgPreview').attr('src', currentData.dialogImg)
  setTheme(currentData.theme, false)
}

module.exports = {
  init: function() {
    loadFromStorage()
    createThemeButtons()
    createSidebar()
    setTheme(currentData.theme, false)
    renderHistory()
  },
  getCurrentData: function() {
    return currentData
  },
  getDialogImg: function() {
    return currentData.dialogImg
  }
}
