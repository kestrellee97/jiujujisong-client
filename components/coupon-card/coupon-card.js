Component({
  properties: {
    coupon: {
      type: Object,
      value: {}
    },
    disabled: {
      type: Boolean,
      value: false
    },
    selected: {
      type: Boolean,
      value: false
    },
    actionText: {
      type: String,
      value: '去使用'
    },
    statusText: {
      type: String,
      value: '已使用'
    }
  },

  methods: {
    onUse() {
      if (this.data.disabled) return;
      this.triggerEvent('use', { coupon: this.data.coupon });
    }
  }
});
