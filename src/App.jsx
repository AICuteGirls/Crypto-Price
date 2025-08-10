import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Copy, Download, Upload, TrendingUp, TrendingDown } from 'lucide-react'
import domtoimage from 'dom-to-image'
import vavilonLogo from './assets/vavilon-logo.png'
import './App.css'

function App() {
  const [csvData, setCsvData] = useState('')
  const [parsedData, setParsedData] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const visualizationRef = useRef(null)

  const sampleData = `НАЗВАНИЕ,ТИКЕР,СТОИМОСТЬ,ИЗМЕНЕНИЕ ЗА ДЕНЬ в стоимости (+/-),ИЗМЕНЕНИЕ ЗА ДЕНЬ в % (+/-)
USDT/RUB,USDT,₽79.98,+0.01,+0.01%
Bitcoin,BTC,116854.73,-34.95,-0.03%
Ethereum,ETH,4272.04,+226.99,+5.61%
Solana,SOL,245.67,+12.34,+5.29%
Cardano,ADA,1.23,-0.05,-3.90%`

  const loadSampleData = () => {
    setCsvData(sampleData)
    parseCSV(sampleData)
  }

  const parseCSV = (data) => {
    const lines = data.trim().split('\n')
    if (lines.length < 2) return

    const headers = lines[0].split(',')
    const parsed = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',')
      if (values.length >= 5) {
        parsed.push({
          name: values[0],
          ticker: values[1],
          price: values[2],
          priceChange: values[3],
          percentChange: values[4]
        })
      }
    }
    setParsedData(parsed)
  }

  const handleCSVChange = (e) => {
    const value = e.target.value
    setCsvData(value)
    if (value.trim()) {
      parseCSV(value)
    } else {
      setParsedData([])
    }
  }

  const formatPrice = (price, ticker) => {
    if (ticker === 'USDT' && price.includes('₽')) {
      return price
    }
    if (ticker !== 'USDT' && !price.includes('$') && !price.includes('₽')) {
      return `$${price}`
    }
    return price
  }

  const getChangeColor = (change) => {
    if (change.startsWith('+')) return 'text-emerald-400'
    if (change.startsWith('-')) return 'text-rose-400'
    return 'text-amber-300'
  }

  const getChangeIcon = (change) => {
    if (change.startsWith('+')) return <TrendingUp className="w-4 h-4" />
    if (change.startsWith('-')) return <TrendingDown className="w-4 h-4" />
    return null
  }

  const copyToClipboard = async () => {
    if (!visualizationRef.current) return
    
    try {
      setIsGenerating(true)
      
      const blob = await domtoimage.toBlob(visualizationRef.current, {
        width: 800,
        height: 800,
        quality: 1,
        bgcolor: 'transparent',
        style: {
          margin: '0',
          padding: '0'
        }
      })
      
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ])
        alert('Изображение скопировано в буфер обмена!')
      } catch (err) {
        console.error('Ошибка копирования:', err)
        alert('Ошибка копирования изображения')
      }
      setIsGenerating(false)
    } catch (err) {
      console.error('Ошибка генерации изображения:', err)
      alert('Ошибка генерации изображения')
      setIsGenerating(false)
    }
  }

  const downloadImage = async () => {
    if (!visualizationRef.current) return
    
    try {
      setIsGenerating(true)
      
      const blob = await domtoimage.toBlob(visualizationRef.current, {
        width: 800,
        height: 800,
        quality: 1,
        bgcolor: 'transparent',
        style: {
          margin: '0',
          padding: '0'
        }
      })
      
      const url = URL.createObjectURL(blob)
      
      // Check if mobile device
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      
      if (isMobile && navigator.share) {
        // Use Web Share API on mobile
        const file = new File([blob], 'crypto-rates.png', { type: 'image/png' })
        navigator.share({
          title: 'Биржевые курсы криптовалют',
          text: 'Актуальные курсы криптовалют от VAVILON',
          files: [file]
        }).catch(err => {
          console.error('Ошибка шаринга:', err)
          // Fallback to download
          downloadFallback(url)
        })
      } else {
        // Regular download
        downloadFallback(url)
      }
      
      setIsGenerating(false)
    } catch (err) {
      console.error('Ошибка генерации изображения:', err)
      alert('Ошибка генерации изображения')
      setIsGenerating(false)
    }
  }

  const downloadFallback = (url) => {
    const link = document.createElement('a')
    link.href = url
    link.download = 'crypto-rates.png'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent mb-2">
            Генератор визуализации криптовалют
          </h1>
          <p className="text-slate-400">
            Создайте красивую визуализацию курсов криптовалют для публикации в Telegram
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* CSV Input Section */}
          <Card className="p-6 bg-slate-800/50 border-slate-700">
            <h2 className="text-xl font-semibold text-amber-300 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Данные CSV
            </h2>
            
            <Button 
              onClick={loadSampleData}
              className="w-full mb-4 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-900 font-medium"
            >
              <Upload className="w-4 h-4 mr-2" />
              Загрузить пример данных
            </Button>

            <Textarea
              value={csvData}
              onChange={handleCSVChange}
              placeholder="Вставьте CSV данные в формат:
НАЗВАНИЕ,ТИКЕР,СТОИМОСТЬ,ИЗМЕНЕНИЕ ЗА ДЕНЬ в стоимости (+/-),ИЗМЕНЕНИЕ ЗА ДЕНЬ в % (+/-)
USDT/RUB,USDT,₽79.98,+0.01,+0.01%
Bitcoin,BTC,116854.73,-34.95,-0.03%"
              className="min-h-[200px] bg-slate-900/50 border-slate-600 text-slate-200 placeholder:text-slate-500"
            />
            
            {parsedData.length > 0 && (
              <p className="text-sm text-emerald-400 mt-2 flex items-center gap-1">
                ✓ Обработано {parsedData.length} записей
              </p>
            )}
          </Card>

          {/* Visualization Preview */}
          <Card className="p-6 bg-slate-800/50 border-slate-700">
            <h2 className="text-xl font-semibold text-amber-300 mb-4">
              Предварительный просмотр
            </h2>
            
            {parsedData.length > 0 ? (
              <div className="space-y-4">
                {/* Square Visualization Container */}
                <div className="flex justify-center">
                  <div 
                    ref={visualizationRef}
                    style={{ 
                      width: '500px',
                      height: '500px',
                      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 20%, #374151 40%, #d97706 70%, #f59e0b 100%)',
                      borderRadius: '24px',
                      position: 'relative',
                      overflow: 'hidden',
                      fontFamily: 'system-ui, -apple-system, sans-serif'
                    }}
                  >
                    {/* Decorative Background Elements */}
                    <div style={{
                      position: 'absolute',
                      top: '0',
                      left: '0',
                      right: '0',
                      bottom: '0',
                      opacity: '0.2',
                      pointerEvents: 'none'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: '32px',
                        right: '32px',
                        width: '128px',
                        height: '128px',
                        background: 'radial-gradient(circle, #fbbf24 0%, #f59e0b 100%)',
                        borderRadius: '50%',
                        filter: 'blur(48px)'
                      }}></div>
                      <div style={{
                        position: 'absolute',
                        bottom: '32px',
                        left: '32px',
                        width: '96px',
                        height: '96px',
                        background: 'radial-gradient(circle, #fde047 0%, #f59e0b 100%)',
                        borderRadius: '50%',
                        filter: 'blur(32px)'
                      }}></div>
                    </div>

                    {/* Header with Logo - Fixed Position */}
                    <div style={{
                      position: 'absolute',
                      top: '32px',
                      left: '32px',
                      right: '32px',
                      height: '80px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '16px'
                    }}>
                      <div style={{ position: 'relative' }}>
                        <div style={{
                          position: 'absolute',
                          top: '0',
                          left: '0',
                          right: '0',
                          bottom: '0',
                          background: 'linear-gradient(45deg, #fbbf24, #f59e0b)',
                          borderRadius: '50%',
                          filter: 'blur(16px)',
                          opacity: '0.5'
                        }}></div>
                        <img 
                          src={vavilonLogo} 
                          alt="VAVILON" 
                          style={{
                            position: 'relative',
                            width: '64px',
                            height: '64px',
                            filter: 'drop-shadow(0 25px 25px rgba(0, 0, 0, 0.5))'
                          }}
                        />
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <h1 style={{
                          fontSize: '28px',
                          fontWeight: 'bold',
                          background: 'linear-gradient(45deg, #fef3c7, #fde047, #fbbf24)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          lineHeight: '1.1',
                          margin: '0'
                        }}>
                          Биржевые курсы
                        </h1>
                        <h2 style={{
                          fontSize: '20px',
                          fontWeight: 'bold',
                          background: 'linear-gradient(45deg, #fef3c7, #fde047, #fbbf24)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          lineHeight: '1.1',
                          margin: '0'
                        }}>
                          криптовалют
                        </h2>
                      </div>
                    </div>

                    {/* Fixed 3 Crypto Rows */}
                    {/* USDT/RUB Row */}
                    <div style={{
                      position: 'absolute',
                      top: '140px',
                      left: '32px',
                      right: '32px',
                      height: '60px',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      background: 'linear-gradient(90deg, rgba(30, 41, 59, 0.9) 0%, rgba(55, 65, 81, 0.7) 100%)',
                      border: '1px solid rgba(217, 119, 6, 0.3)',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          fontSize: '16px',
                          fontWeight: 'bold',
                          color: '#fef3c7',
                          width: '100px'
                        }}>
                          {parsedData[0]?.name || 'USDT/RUB'}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: 'rgba(252, 211, 77, 0.8)',
                          fontWeight: '500',
                          padding: '4px 8px',
                          background: 'rgba(245, 158, 11, 0.2)',
                          borderRadius: '12px'
                        }}>
                          {parsedData[0]?.ticker || 'USDT'}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{
                          fontSize: '18px',
                          fontWeight: 'bold',
                          color: '#f1f5f9'
                        }}>
                          {parsedData[0] ? formatPrice(parsedData[0].price, parsedData[0].ticker) : '₽79.98'}
                        </div>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '500',
                          color: parsedData[0]?.percentChange?.startsWith('+') ? '#34d399' : parsedData[0]?.percentChange?.startsWith('-') ? '#f87171' : '#fbbf24'
                        }}>
                          {parsedData[0]?.percentChange || '+0.01%'}
                        </div>
                      </div>
                    </div>

                    {/* Bitcoin Row */}
                    <div style={{
                      position: 'absolute',
                      top: '220px',
                      left: '32px',
                      right: '32px',
                      height: '60px',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      background: 'linear-gradient(90deg, rgba(30, 41, 59, 0.9) 0%, rgba(55, 65, 81, 0.7) 100%)',
                      border: '1px solid rgba(217, 119, 6, 0.3)',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          fontSize: '16px',
                          fontWeight: 'bold',
                          color: '#fef3c7',
                          width: '100px'
                        }}>
                          {parsedData[1]?.name || 'Bitcoin'}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: 'rgba(252, 211, 77, 0.8)',
                          fontWeight: '500',
                          padding: '4px 8px',
                          background: 'rgba(245, 158, 11, 0.2)',
                          borderRadius: '12px'
                        }}>
                          {parsedData[1]?.ticker || 'BTC'}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{
                          fontSize: '18px',
                          fontWeight: 'bold',
                          color: '#f1f5f9'
                        }}>
                          {parsedData[1] ? formatPrice(parsedData[1].price, parsedData[1].ticker) : '$116854.73'}
                        </div>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '500',
                          color: parsedData[1]?.percentChange?.startsWith('+') ? '#34d399' : parsedData[1]?.percentChange?.startsWith('-') ? '#f87171' : '#fbbf24'
                        }}>
                          {parsedData[1]?.percentChange || '-0.03%'}
                        </div>
                      </div>
                    </div>

                    {/* Ethereum Row */}
                    <div style={{
                      position: 'absolute',
                      top: '300px',
                      left: '32px',
                      right: '32px',
                      height: '60px',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      background: 'linear-gradient(90deg, rgba(30, 41, 59, 0.9) 0%, rgba(55, 65, 81, 0.7) 100%)',
                      border: '1px solid rgba(217, 119, 6, 0.3)',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          fontSize: '16px',
                          fontWeight: 'bold',
                          color: '#fef3c7',
                          width: '100px'
                        }}>
                          {parsedData[2]?.name || 'Ethereum'}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: 'rgba(252, 211, 77, 0.8)',
                          fontWeight: '500',
                          padding: '4px 8px',
                          background: 'rgba(245, 158, 11, 0.2)',
                          borderRadius: '12px'
                        }}>
                          {parsedData[2]?.ticker || 'ETH'}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{
                          fontSize: '18px',
                          fontWeight: 'bold',
                          color: '#f1f5f9'
                        }}>
                          {parsedData[2] ? formatPrice(parsedData[2].price, parsedData[2].ticker) : '$4272.04'}
                        </div>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '500',
                          color: parsedData[2]?.percentChange?.startsWith('+') ? '#34d399' : parsedData[2]?.percentChange?.startsWith('-') ? '#f87171' : '#fbbf24'
                        }}>
                          {parsedData[2]?.percentChange || '+5.61%'}
                        </div>
                      </div>
                    </div>

                    {/* Footer with Text Only - Fixed Position */}
                    <div style={{
                      position: 'absolute',
                      bottom: '32px',
                      left: '32px',
                      right: '32px',
                      textAlign: 'center'
                    }}>
                      <div style={{
                        fontSize: '24px',
                        fontWeight: 'bold',
                        background: 'linear-gradient(45deg, #fde68a, #fbbf24, #f59e0b)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        marginBottom: '8px'
                      }}>
                        VAVILON
                      </div>
                      <div style={{
                        fontSize: '14px',
                        color: 'rgba(254, 243, 199, 0.9)',
                        fontWeight: '500'
                      }}>
                        Надёжный криптообменник
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button 
                    onClick={copyToClipboard}
                    disabled={isGenerating}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-medium"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {isGenerating ? 'Генерация...' : 'Скопировать'}
                  </Button>
                  
                  <Button 
                    onClick={downloadImage}
                    disabled={isGenerating}
                    className="flex-1 bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700 text-white font-medium"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {isGenerating ? 'Генерация...' : 'Скачать'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Загрузите CSV данные для предварительного просмотра</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

export default App

