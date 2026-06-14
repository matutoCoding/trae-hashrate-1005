export default defineAppConfig({
  pages: [
    'pages/stockScionEntry/index',
    'pages/cutPlanning/index',
    'pages/alignmentEval/index',
    'pages/survivalLedger/index',
    'pages/experienceBase/index'
  ],
  window: {
    backgroundTextStyle: 'dark',
    navigationBarBackgroundColor: '#2E7D32',
    navigationBarTitleText: '嫁接规划系统',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F9F5'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#2E7D32',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/stockScionEntry/index',
        text: '砧穗录入'
      },
      {
        pagePath: 'pages/cutPlanning/index',
        text: '切口规划'
      },
      {
        pagePath: 'pages/alignmentEval/index',
        text: '对位评估'
      },
      {
        pagePath: 'pages/survivalLedger/index',
        text: '成活台账'
      },
      {
        pagePath: 'pages/experienceBase/index',
        text: '经验库'
      }
    ]
  }
})
