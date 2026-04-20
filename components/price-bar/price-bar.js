const util = require('../../utils/util');

Component({
  properties: {
    totalAmount: {
      type: Number,
      value: 0
    },
    actionText: {
      type: String,
      value: '提交'
    },
    detailText: {
      type: String,
      value: ''
    },
    disabled: {
      type: Boolean,
      value: false
    }
  },

  data: {
    totalPrice: '0.00'
  },

  observers: {
    'totalAmount': function (amount) {
      this.setData({
        totalPrice: util.formatPrice(amount)
      });
    }
  },

  methods: {
    onAction() {
      if (this.data.disabled) return;
      this.triggerEvent('action');
    }
  }
});
