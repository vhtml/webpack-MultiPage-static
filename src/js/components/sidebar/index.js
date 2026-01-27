require('../../../css/lib/reset.css')
require('../../../css/common/global.css')
require('../../../css/common/grid.css')
require('../../../css/common/themes.css')
require('../../../css/common/sidebar.css')

/* eslint-disable no-undef */

function Sidebar() {
  this.currentTheme = localStorage.getItem('theme') || 'default'
  this.customContent = JSON.parse(localStorage.getItem('customContent') || '{}')
  this.history = JSON.parse(localStorage.getItem('history') || '[]')
  this.init()
}

Sidebar.prototype = {
  init: function () {
    this.createSidebar()
    this.bindEvents()
    this.loadSavedContent()
    this.applyTheme(this.currentTheme)
    this.renderHistory()
  },

  createSidebar: function () {
    const sidebarHTML = `
      <div class="sidebar" id="sidebar">
        <div class="sidebar-section">
          <h3 class="sidebar-title">主题切换</h3>
          <div class="theme-selector">
            <button class="theme-btn" data-theme="default">默认</button>
            <button class="theme-btn" data-theme="pink">粉色</button>
            <button class="theme-btn" data-theme="blue">蓝色</button>
            <button class="theme-btn" data-theme="yellow">黄色</button>
          </div>
        </div>

        <div class="sidebar-section">
          <h3 class="sidebar-title">修改文字</h3>
          <div class="form-group">
            <label class="form-label">页面文字</label>
            <input type="text" class="form-input" id="pageText" placeholder="输入新的页面文字">
          </div>
        </div>

        <div class="sidebar-section">
          <h3 class="sidebar-title">修改图片</h3>
          <div class="form-group">
            <label class="form-label">页面图片</label>
            <div class="file-upload">
              <button class="file-upload-btn">选择页面图片</button>
              <input type="file" id="pageImage" accept="image/*">
            </div>
            <img id="pageImagePreview" class="preview-image" style="display: none;">
            <button class="restore-btn" id="clearPageImage" style="display: none;">清除图片</button>
          </div>
          <div class="form-group">
            <label class="form-label">弹窗图片</label>
            <div class="file-upload">
              <button class="file-upload-btn">选择弹窗图片</button>
              <input type="file" id="dialogImage" accept="image/*">
            </div>
            <img id="dialogImagePreview" class="preview-image" style="display: none;">
            <button class="restore-btn" id="clearDialogImage" style="display: none;">清除图片</button>
          </div>
        </div>

        <div class="sidebar-section">
          <h3 class="sidebar-title">历史记录</h3>
          <div class="history-list" id="historyList">
            <div class="history-item">
              <div class="history-time">暂无历史记录</div>
            </div>
          </div>
        </div>

        <button class="save-btn" id="saveBtn">保存修改</button>
      </div>
      <button class="sidebar-toggle" id="sidebarToggle">☰</button>
    `

    $('body').append(sidebarHTML)
  },

  bindEvents: function () {
    const self = this

    $(document).on('click', '.theme-btn', function () {
      const theme = $(this).data('theme')
      self.applyTheme(theme)
    })

    $('#sidebarToggle').on('click', function () {
      $('#sidebar').toggleClass('collapsed')
    })

    $('#pageImage').on('change', function (e) {
      self.handleImageUpload(e, 'pageImagePreview', 'pageImage')
    })

    $('#dialogImage').on('change', function (e) {
      self.handleImageUpload(e, 'dialogImagePreview', 'dialogImage')
    })

    $('#clearPageImage').on('click', function () {
      $('#pageImagePreview').hide()
      $('#clearPageImage').hide()
      $('#pageImage').val('')
      delete self.customContent.pageImage
    })

    $('#clearDialogImage').on('click', function () {
      $('#dialogImagePreview').hide()
      $('#clearDialogImage').hide()
      $('#dialogImage').val('')
      delete self.customContent.dialogImage
    })

    $('#saveBtn').on('click', function () {
      self.saveChanges()
    })

    $(document).on('click', '.restore-btn', function () {
      const index = $(this).data('index')
      self.restoreVersion(index)
    })
  },

  applyTheme: function (theme) {
    this.currentTheme = theme
    $('html').attr('data-theme', theme)
    $('.theme-btn').removeClass('active')
    $(`.theme-btn[data-theme="${theme}"]`).addClass('active')
    localStorage.setItem('theme', theme)
  },

  handleImageUpload: function (e, previewId, storageKey) {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = function (event) {
        $(`#${previewId}`).attr('src', event.target.result).show()
        this.customContent[storageKey] = event.target.result
      }.bind(this)
      reader.readAsDataURL(file)
    }
  },

  saveChanges: function () {
    const pageText = $('#pageText').val()
    const pageImagePreview = $('#pageImagePreview')
    const dialogImagePreview = $('#dialogImagePreview')

    const changes = []

    // 检查文字修改
    if (pageText !== this.customContent.pageText) {
      if (pageText) {
        this.customContent.pageText = pageText
        changes.push('修改了页面文字')
      } else if (this.customContent.pageText) {
        delete this.customContent.pageText
        changes.push('清除了页面文字')
      }
    }

    // 检查页面图片修改
    const pageImage = pageImagePreview.is(':visible') ? pageImagePreview.attr('src') : null
    if (pageImage !== this.customContent.pageImage) {
      if (pageImage) {
        this.customContent.pageImage = pageImage
        changes.push('修改了页面图片')
      } else if (this.customContent.pageImage) {
        delete this.customContent.pageImage
        changes.push('清除了页面图片')
      }
    }

    // 检查弹窗图片修改
    const dialogImage = dialogImagePreview.is(':visible') ? dialogImagePreview.attr('src') : null
    if (dialogImage !== this.customContent.dialogImage) {
      if (dialogImage) {
        this.customContent.dialogImage = dialogImage
        changes.push('修改了弹窗图片')
      } else if (this.customContent.dialogImage) {
        delete this.customContent.dialogImage
        changes.push('清除了弹窗图片')
      }
    }

    if (changes.length > 0) {
      const version = {
        timestamp: new Date().getTime(),
        date: new Date().toLocaleString(),
        changes: changes,
        content: JSON.parse(JSON.stringify(this.customContent))
      }

      this.history.unshift(version)
      if (this.history.length > 10) {
        this.history.pop()
      }

      localStorage.setItem('customContent', JSON.stringify(this.customContent))
      localStorage.setItem('history', JSON.stringify(this.history))

      this.renderHistory()
      this.applyChanges()
      alert('保存成功！')
    } else {
      alert('请至少进行一项修改')
    }
  },

  applyChanges: function () {
    if (this.customContent.pageText) {
      $('.text').text(this.customContent.pageText)
    } else {
      $('.text').text('这是由js生成的一句话。')
    }
    if (this.customContent.pageImage) {
      $('.img img').attr('src', this.customContent.pageImage)
    } else {
      $('.img img').attr('src', '../img/4.png')
    }
    if (this.customContent.dialogImage) {
      window.customDialogImage = this.customContent.dialogImage
    } else {
      delete window.customDialogImage
    }
  },

  loadSavedContent: function () {
    if (this.customContent.pageText) {
      $('#pageText').val(this.customContent.pageText)
    } else {
      $('#pageText').val('')
    }
    if (this.customContent.pageImage) {
      $('#pageImagePreview').attr('src', this.customContent.pageImage).show()
      $('#clearPageImage').show()
    } else {
      $('#pageImagePreview').hide()
      $('#clearPageImage').hide()
    }
    if (this.customContent.dialogImage) {
      $('#dialogImagePreview').attr('src', this.customContent.dialogImage).show()
      $('#clearDialogImage').show()
    } else {
      $('#dialogImagePreview').hide()
      $('#clearDialogImage').hide()
    }
    this.applyChanges()
  },

  renderHistory: function () {
    const historyList = $('#historyList')
    if (this.history.length === 0) {
      historyList.html('<div class="history-item"><div class="history-time">暂无历史记录</div></div>')
      return
    }

    let html = ''
    this.history.forEach((item, index) => {
      html += `
        <div class="history-item">
          <div class="history-time">${item.date}</div>
          <div class="history-desc">${item.changes.join('、')}</div>
          <button class="restore-btn" data-index="${index}">恢复此版本</button>
        </div>
      `
    })
    historyList.html(html)
  },

  restoreVersion: function (index) {
    if (confirm('确定要恢复到此版本吗？')) {
      const version = this.history[index]
      this.customContent = JSON.parse(JSON.stringify(version.content))
      localStorage.setItem('customContent', JSON.stringify(this.customContent))

      this.loadSavedContent()
      this.applyChanges()
      alert('恢复成功！')
    }
  }
}

module.exports = Sidebar
