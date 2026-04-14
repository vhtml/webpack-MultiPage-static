require('../../css/lib/reset.css')
require('../../css/common/global.css')
require('../../css/common/grid.css')
require('../../css/common/themes.less')
require('../../css/common/sidebar.less')
require('../../css/page/index.less')

/* eslint-disable no-undef */
var DEFAULT_TEXT = '这是由js生成的一句话。'

var originalPageImgSrc = null

function getStorageKey(key) {
  return 'customizer_' + key
}

function saveToStorage(key, value) {
  localStorage.setItem(getStorageKey(key), JSON.stringify(value))
}

function getFromStorage(key, defaultValue) {
  var stored = localStorage.getItem(getStorageKey(key))
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch (e) {
      return defaultValue
    }
  }
  return defaultValue
}

function hasUserModified(key) {
  return localStorage.getItem(getStorageKey(key)) !== null
}

function getCurrentState() {
  var currentPageImg = null
  var $existingImg = $('.g-bd .img img')
  if ($existingImg.length > 0) {
    currentPageImg = $existingImg.attr('src')
  }
  
  return {
    theme: getFromStorage('theme', 'default'),
    text: getFromStorage('text', DEFAULT_TEXT),
    pageImg: hasUserModified('pageImg') ? getFromStorage('pageImg', null) : null,
    dialogImg: hasUserModified('dialogImg') ? getFromStorage('dialogImg', null) : null,
    isDefault: !hasUserModified('theme') && !hasUserModified('text') && !hasUserModified('pageImg') && !hasUserModified('dialogImg'),
    timestamp: Date.now()
  }
}

function saveToHistory(state) {
  var history = getFromStorage('history', [])
  
  var historyEntry = {
    theme: state.theme,
    text: state.text,
    pageImg: state.pageImg,
    dialogImg: state.dialogImg,
    isDefault: state.isDefault,
    timestamp: state.timestamp || Date.now()
  }
  
  history.unshift(historyEntry)
  if (history.length > 20) {
    history = history.slice(0, 20)
  }
  saveToStorage('history', history)
  renderHistory()
}

function applyState(state) {
  if (state.isDefault) {
    resetAllToDefault()
    return
  }
  
  if (state.theme) {
    setTheme(state.theme)
  }
  if (state.text) {
    updateText(state.text)
  }
  if (state.pageImg) {
    updatePageImage(state.pageImg)
  } else if (state.pageImg === null && originalPageImgSrc) {
    resetPageImageToDefault()
  }
  if (state.dialogImg) {
    updateDialogImage(state.dialogImg)
  } else if (state.dialogImg === null) {
    resetDialogImageToDefault()
  }
}

function setTheme(theme) {
  if (theme === 'default') {
    $('html').removeAttr('data-theme')
    localStorage.removeItem(getStorageKey('theme'))
  } else {
    $('html').attr('data-theme', theme)
    saveToStorage('theme', theme)
  }
  updateThemeButtons(theme)
}

function updateThemeButtons(activeTheme) {
  $('.theme-btn').removeClass('active')
  $('.theme-btn[data-theme="' + activeTheme + '"]').addClass('active')
}

function updateText(text) {
  var $text = $('.text')
  if ($text.length === 0) {
    $('.g-bd').append('<p class="text"></p>')
    $text = $('.text')
  }
  $text.text(text)
  saveToStorage('text', text)
  $('#textInput').val(text)
}

function resetTextToDefault() {
  var $text = $('.text')
  if ($text.length === 0) {
    $('.g-bd').append('<p class="text">' + DEFAULT_TEXT + '</p>')
  } else {
    $text.text(DEFAULT_TEXT)
  }
  localStorage.removeItem(getStorageKey('text'))
  $('#textInput').val(DEFAULT_TEXT)
}

function updatePageImage(imgSrc) {
  var $img = $('.g-bd .img img')
  if ($img.length === 0) {
    $('.g-bd').append('<p class="img"><img src="" alt=""></p>')
    $img = $('.g-bd .img img')
  }
  $img.attr('src', imgSrc)
  saveToStorage('pageImg', imgSrc)
}

function resetPageImageToDefault() {
  if (originalPageImgSrc) {
    var $img = $('.g-bd .img img')
    if ($img.length === 0) {
      $('.g-bd').append('<p class="img"><img src="' + originalPageImgSrc + '" alt=""></p>')
    } else {
      $img.attr('src', originalPageImgSrc)
    }
  }
  localStorage.removeItem(getStorageKey('pageImg'))
  $('#pageImgPreview').hide()
  $('#pageImgInput').removeData('imgSrc')
  $('#pageImgName').text('默认图片')
}

function updateDialogImage(imgSrc) {
  saveToStorage('dialogImg', imgSrc)
}

function resetDialogImageToDefault() {
  localStorage.removeItem(getStorageKey('dialogImg'))
  $('#dialogImgPreview').hide()
  $('#dialogImgInput').removeData('imgSrc')
  $('#dialogImgName').text('默认图片')
}

function resetAllToDefault() {
  localStorage.removeItem(getStorageKey('theme'))
  localStorage.removeItem(getStorageKey('text'))
  localStorage.removeItem(getStorageKey('pageImg'))
  localStorage.removeItem(getStorageKey('dialogImg'))
  
  $('html').removeAttr('data-theme')
  updateThemeButtons('default')
  
  resetTextToDefault()
  resetPageImageToDefault()
  resetDialogImageToDefault()
}

function getFileNameFromSrc(src) {
  if (!src) {
    return '默认图片'
  }
  if (src.indexOf('base64') !== -1) {
    return '已上传图片'
  }
  var parts = src.split('/')
  return parts[parts.length - 1]
}

function renderHistory() {
  var history = getFromStorage('history', [])
  var $historyList = $('#historyList')
  
  if (history.length === 0) {
    $historyList.html('<div class="empty-history">暂无修改记录</div>')
    return
  }
  
  var currentState = getCurrentState()
  var html = ''
  
  history.forEach(function(item, index) {
    var isActive = false
    if (item.isDefault && currentState.isDefault) {
      isActive = true
    } else if (!item.isDefault && !currentState.isDefault) {
      isActive = item.text === currentState.text && 
                 item.pageImg === currentState.pageImg &&
                 item.dialogImg === currentState.dialogImg &&
                 item.theme === currentState.theme
    }
    
    var preview = ''
    if (item.isDefault) {
      preview = '默认状态'
    } else {
      if (item.text && item.text !== DEFAULT_TEXT) {
        preview += '文字: ' + item.text.substring(0, 20) + (item.text.length > 20 ? '...' : '') + ' '
      }
      if (item.pageImg) {
        preview += '[页面图] '
      }
      if (item.dialogImg) {
        preview += '[弹窗图]'
      }
      if (!preview) {
        preview = '主题: ' + (item.theme || '默认')
      }
    }
    
    var date = new Date(item.timestamp)
    var timeStr = date.toLocaleString()
    
    html += '<div class="history-item' + (isActive ? ' active' : '') + '" data-index="' + index + '">'
    html += '<div class="history-time">' + timeStr + '</div>'
    html += '<div class="history-preview">' + preview + '</div>'
    html += '</div>'
  })
  
  $historyList.html(html)
  
  $('.history-item').off('click').on('click', function() {
    var index = parseInt($(this).data('index'))
    var historyItem = history[index]
    if (historyItem) {
      applyState(historyItem)
      renderHistory()
    }
  })
}

function createSidebar() {
  var sidebarHtml = ''
  sidebarHtml += '<button class="sidebar-toggle" id="sidebarToggle">☰</button>'
  sidebarHtml += '<div class="sidebar" id="sidebar">'
  sidebarHtml += '<div class="sidebar-content">'
  
  sidebarHtml += '<div class="sidebar-section">'
  sidebarHtml += '<h3 class="sidebar-title">主题切换</h3>'
  sidebarHtml += '<div class="theme-selector">'
  sidebarHtml += '<button class="theme-btn default" data-theme="default" title="默认">默认</button>'
  sidebarHtml += '<button class="theme-btn pink" data-theme="pink" title="粉色系">粉色</button>'
  sidebarHtml += '<button class="theme-btn blue" data-theme="blue" title="蓝色系">蓝色</button>'
  sidebarHtml += '<button class="theme-btn yellow" data-theme="yellow" title="黄色系">黄色</button>'
  sidebarHtml += '</div>'
  sidebarHtml += '</div>'
  
  sidebarHtml += '<div class="sidebar-section">'
  sidebarHtml += '<h3 class="sidebar-title">修改文字</h3>'
  sidebarHtml += '<div class="form-group">'
  sidebarHtml += '<label for="textInput">页面文字</label>'
  sidebarHtml += '<textarea id="textInput" placeholder="输入要修改的文字..."></textarea>'
  sidebarHtml += '</div>'
  sidebarHtml += '<button class="action-btn" id="applyTextBtn">应用文字</button>'
  sidebarHtml += '<button class="action-btn secondary" id="resetTextBtn">恢复默认</button>'
  sidebarHtml += '</div>'
  
  sidebarHtml += '<div class="sidebar-section">'
  sidebarHtml += '<h3 class="sidebar-title">修改页面图片</h3>'
  sidebarHtml += '<div class="form-group">'
  sidebarHtml += '<div class="file-upload-wrapper">'
  sidebarHtml += '<input type="file" id="pageImgInput" accept="image/*" style="display:none">'
  sidebarHtml += '<button class="file-upload-btn" id="pageImgBtn">选择图片</button>'
  sidebarHtml += '<span class="file-name" id="pageImgName">默认图片</span>'
  sidebarHtml += '</div>'
  sidebarHtml += '<img class="image-preview" id="pageImgPreview" style="display:none">'
  sidebarHtml += '</div>'
  sidebarHtml += '<button class="action-btn" id="applyPageImgBtn">应用页面图片</button>'
  sidebarHtml += '<button class="action-btn secondary" id="resetPageImgBtn">恢复默认</button>'
  sidebarHtml += '</div>'
  
  sidebarHtml += '<div class="sidebar-section">'
  sidebarHtml += '<h3 class="sidebar-title">修改弹窗图片</h3>'
  sidebarHtml += '<div class="form-group">'
  sidebarHtml += '<div class="file-upload-wrapper">'
  sidebarHtml += '<input type="file" id="dialogImgInput" accept="image/*" style="display:none">'
  sidebarHtml += '<button class="file-upload-btn" id="dialogImgBtn">选择图片</button>'
  sidebarHtml += '<span class="file-name" id="dialogImgName">默认图片</span>'
  sidebarHtml += '</div>'
  sidebarHtml += '<img class="image-preview" id="dialogImgPreview" style="display:none">'
  sidebarHtml += '</div>'
  sidebarHtml += '<button class="action-btn" id="applyDialogImgBtn">应用弹窗图片</button>'
  sidebarHtml += '<button class="action-btn secondary" id="resetDialogImgBtn">恢复默认</button>'
  sidebarHtml += '</div>'
  
  sidebarHtml += '<div class="sidebar-section">'
  sidebarHtml += '<h3 class="sidebar-title">历史版本</h3>'
  sidebarHtml += '<div class="history-list" id="historyList"></div>'
  sidebarHtml += '<button class="action-btn secondary" id="resetAllBtn">恢复全部默认</button>'
  sidebarHtml += '</div>'
  
  sidebarHtml += '</div>'
  sidebarHtml += '</div>'
  
  $('body').append(sidebarHtml)
  
  var $sidebar = $('#sidebar')
  var $toggle = $('#sidebarToggle')
  var $mainContent = $('.g-bd, .g-hd, .g-ft')
  
  $mainContent.wrapAll('<div class="main-content" id="mainContent"></div>')
  
  $toggle.on('click', function() {
    $sidebar.toggleClass('hidden')
    $('#mainContent').toggleClass('full')
  })
  
  $('.theme-btn').on('click', function() {
    var theme = $(this).data('theme')
    setTheme(theme)
    saveToHistory(getCurrentState())
  })
  
  $('#textInput').val(hasUserModified('text') ? getFromStorage('text', DEFAULT_TEXT) : DEFAULT_TEXT)
  
  $('#applyTextBtn').on('click', function() {
    var newText = $('#textInput').val()
    if (newText) {
      updateText(newText)
      saveToHistory(getCurrentState())
    }
  })
  
  $('#resetTextBtn').on('click', function() {
    resetTextToDefault()
    saveToHistory(getCurrentState())
  })
  
  $('#pageImgBtn').on('click', function() {
    $('#pageImgInput').click()
  })
  
  $('#pageImgInput').on('change', function(e) {
    var file = e.target.files[0]
    if (file) {
      var reader = new FileReader()
      reader.onload = function(event) {
        var imgSrc = event.target.result
        $('#pageImgPreview').attr('src', imgSrc).show()
        $('#pageImgName').text(file.name)
        $('#pageImgInput').data('imgSrc', imgSrc)
      }
      reader.readAsDataURL(file)
    }
  })
  
  $('#applyPageImgBtn').on('click', function() {
    var imgSrc = $('#pageImgInput').data('imgSrc')
    if (imgSrc) {
      updatePageImage(imgSrc)
      saveToHistory(getCurrentState())
    }
  })
  
  $('#resetPageImgBtn').on('click', function() {
    resetPageImageToDefault()
    saveToHistory(getCurrentState())
  })
  
  $('#dialogImgBtn').on('click', function() {
    $('#dialogImgInput').click()
  })
  
  $('#dialogImgInput').on('change', function(e) {
    var file = e.target.files[0]
    if (file) {
      var reader = new FileReader()
      reader.onload = function(event) {
        var imgSrc = event.target.result
        $('#dialogImgPreview').attr('src', imgSrc).show()
        $('#dialogImgName').text(file.name)
        $('#dialogImgInput').data('imgSrc', imgSrc)
      }
      reader.readAsDataURL(file)
    }
  })
  
  $('#applyDialogImgBtn').on('click', function() {
    var imgSrc = $('#dialogImgInput').data('imgSrc')
    if (imgSrc) {
      updateDialogImage(imgSrc)
      saveToHistory(getCurrentState())
    }
  })
  
  $('#resetDialogImgBtn').on('click', function() {
    resetDialogImageToDefault()
    saveToHistory(getCurrentState())
  })
  
  $('#resetAllBtn').on('click', function() {
    resetAllToDefault()
    saveToHistory(getCurrentState())
  })
}

$(function() {
  var $pageImg = $('.g-bd .img img')
  if ($pageImg.length > 0) {
    originalPageImgSrc = $pageImg.attr('src')
  }
  
  createSidebar()
  
  var savedTheme = getFromStorage('theme', null)
  if (savedTheme) {
    setTheme(savedTheme)
  } else {
    updateThemeButtons('default')
  }
  
  var savedText = getFromStorage('text', null)
  if (savedText) {
    updateText(savedText)
  } else {
    $('.g-bd').append('<p class="text">' + DEFAULT_TEXT + '</p>')
  }
  
  var savedPageImg = getFromStorage('pageImg', null)
  if (savedPageImg && originalPageImgSrc) {
    updatePageImage(savedPageImg)
  }
  
  if (hasUserModified('pageImg')) {
    $('#pageImgName').text(getFileNameFromSrc(getFromStorage('pageImg', null)))
  }
  if (hasUserModified('dialogImg')) {
    $('#dialogImgName').text(getFileNameFromSrc(getFromStorage('dialogImg', null)))
  }
  
  renderHistory()
  
  $('.btn').click(function () {
    require.ensure(['../components/dialog/index.js'], function (require) {
      var Dialog = require('../components/dialog/index.js')
      var dialogImg = getFromStorage('dialogImg', null)
      new Dialog(dialogImg)
    })
  })
})
