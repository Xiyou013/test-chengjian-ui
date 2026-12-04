<script lang="ts">
export default { name: 'App' }
</script>

<style lang="scss">
@use '@chengjian/foundation-uniapp/theme';

page {
  background-color: #f5f7fa;
  color: #182536;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
}
.page-title {
  display: block; margin-bottom: 20px; font-size: 26px; font-weight: 700; line-height: 1.4;
}
.panel {
  box-sizing: border-box; padding: 18px; border: 1px solid #e2e7ef; border-radius: 12px; background: #fff;
}
.panel + .panel { margin-top: 16px; }
.panel-title { display: block; margin-bottom: 16px; font-size: 17px; font-weight: 600; }
.field-label { display: block; margin-bottom: 8px; font-size: 14px; color: #485b71; }
.field-input {
  box-sizing: border-box; height: 44px; padding: 0 12px; border: 1px solid #c5cfdb;
  border-radius: 7px; background: #fff; font-size: 16px;
}
.field-preview { overflow: hidden; line-height: 42px; white-space: nowrap; text-overflow: ellipsis; }
.primary-action {
  margin: 16px 0 0; border-radius: 7px; background: #0052d9; color: #fff; font-size: 15px; line-height: 44px;
}
.primary-action::after { border: none; }
.primary-action[disabled] { background: #e5eaf1; color: #56657a; }
.secondary-text { color: #62748a; font-size: 14px; line-height: 1.6; }
.separated { margin-top: 20px; }

#chat-top .chat-box {
  .t-chat-message__actionbar {
    max-width: 100%;
    --chat-actionbar-item-padding: 16rpx 0;

    .t-chat-actionbar__inner { flex-wrap: wrap; }
    .t-chat-actionbar__item {
      flex: 1 1 36px;
      width: 96rpx;
      min-height: 36px;
    }
  }

  @media (max-width: 360px) {
    .t-chat-message { padding-inline: 0; }
  }
}

/* #ifdef H5 */
button:focus-visible, uni-button:focus-visible {
  outline: 2px solid #0052d9; outline-offset: -2px;
}
/* #endif */
</style>
