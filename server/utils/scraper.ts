import puppeteer, { Browser, Page } from 'puppeteer'
import { load } from 'cheerio'

export class EshopScraper {
  private browser: Browser | null = null
  private pages: Map<string, Page> = new Map()

  async init() {
    this.browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor'
      ]
    })
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close()
      this.browser = null
    }
    this.pages.clear()
  }

  async getPageForEshop(eshop: string): Promise<Page> {
    if (!this.browser) {
      await this.init()
    }

    if (!this.pages.has(eshop)) {
      const page = await this.browser!.newPage()
      await page.setViewport({ width: 1280, height: 720 })
      await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
      this.pages.set(eshop, page)
    }

    return this.pages.get(eshop)!
  }

  async loginToEshop(eshop: string, username: string, password: string): Promise<boolean> {
    try {
      const page = await this.getPageForEshop(eshop)
      const success = await this.performLogin(page, eshop, username, password)
      return success
    } catch (error) {
      console.error(`Failed to login to ${eshop}:`, error)
      return false
    }
  }

  private async performLogin(page: Page, eshop: string, username: string, password: string): Promise<boolean> {
    const loginConfigs = {
      'macma.sk': {
        loginUrl: 'https://macma.sk/prihlasenie',
        usernameSelector: 'input[name=\"email\"], input[name=\"username\"], #email, #username',
        passwordSelector: 'input[name=\"password\"], #password',
        submitSelector: 'button[type=\"submit\"], input[type=\"submit\"], .btn-primary',
        successIndicator: '.user-menu, .logout, [href*=\"logout\"], .account'
      },
      'anatex.sk': {
        loginUrl: 'https://anatex.sk/prihlasenie',
        usernameSelector: 'input[name=\"email\"], input[name=\"username\"]',
        passwordSelector: 'input[name=\"password\"]',
        submitSelector: 'button[type=\"submit\"], input[type=\"submit\"]',
        successIndicator: '.user-info, .account-menu'
      }
      // Add more e-shop configurations as needed
    }

    const config = loginConfigs[eshop as keyof typeof loginConfigs]
    if (!config) {
      console.warn(`No login configuration for ${eshop}`)
      return false
    }

    try {
      // Navigate to login page
      await page.goto(config.loginUrl, { waitUntil: 'networkidle2', timeout: 30000 })

      // Wait for login form
      await page.waitForSelector(config.usernameSelector, { timeout: 10000 })

      // Fill credentials
      await page.type(config.usernameSelector, username)
      await page.type(config.passwordSelector, password)

      // Submit form
      await Promise.all([
        page.click(config.submitSelector),
        page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }).catch(() => {})
      ])

      // Check for success indicator
      try {
        await page.waitForSelector(config.successIndicator, { timeout: 5000 })
        return true
      } catch {
        // If no success indicator found, check if we're still on login page
        const currentUrl = page.url()
        const isStillOnLogin = currentUrl.includes('login') || currentUrl.includes('prihlasenie')
        return !isStillOnLogin
      }
    } catch (error) {
      console.error(`Login attempt failed for ${eshop}:`, error)
      return false
    }
  }

  async searchProducts(eshop: string, query: string): Promise<any[]> {
    try {
      const page = await this.getPageForEshop(eshop)
      return await this.performSearch(page, eshop, query)
    } catch (error) {
      console.error(`Search failed for ${eshop}:`, error)
      return []
    }
  }

  private async performSearch(page: Page, eshop: string, query: string): Promise<any[]> {
    const searchConfigs = {
      'macma.sk': {
        searchUrl: 'https://macma.sk',
        searchSelector: 'input[name=\"search\"], .search-input, #search',
        searchSubmit: 'button[type=\"submit\"], .search-button',
        productSelector: '.product-item, .product, .item',
        titleSelector: '.product-title, .title, h3, h2',
        priceSelector: '.price, .product-price',
        linkSelector: 'a',
        imageSelector: 'img'
      },
      'anatex.sk': {
        searchUrl: 'https://anatex.sk',
        searchSelector: 'input[name=\"search\"]',
        searchSubmit: '.search-btn',
        productSelector: '.product-item',
        titleSelector: '.product-name',
        priceSelector: '.price',
        linkSelector: 'a',
        imageSelector: 'img'
      }
      // Add more search configurations
    }

    const config = searchConfigs[eshop as keyof typeof searchConfigs]
    if (!config) {
      return []
    }

    try {
      await page.goto(config.searchUrl, { waitUntil: 'networkidle2' })
      
      // Perform search
      await page.waitForSelector(config.searchSelector, { timeout: 5000 })
      await page.type(config.searchSelector, query)
      await page.click(config.searchSubmit)
      await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {})

      // Extract products
      await page.waitForSelector(config.productSelector, { timeout: 5000 }).catch(() => {})
      
      const products = await page.evaluate((selectors) => {
        const items = document.querySelectorAll(selectors.productSelector)
        return Array.from(items).slice(0, 10).map(item => {
          const titleEl = item.querySelector(selectors.titleSelector)
          const priceEl = item.querySelector(selectors.priceSelector)
          const linkEl = item.querySelector(selectors.linkSelector)
          const imageEl = item.querySelector(selectors.imageSelector)

          return {
            title: titleEl?.textContent?.trim() || '',
            price: priceEl?.textContent?.trim() || '',
            link: linkEl?.getAttribute('href') || '',
            image: imageEl?.getAttribute('src') || ''
          }
        })
      }, config)

      return products.filter(p => p.title)
    } catch (error) {
      console.error(`Search execution failed for ${eshop}:`, error)
      return []
    }
  }
}

// Singleton instance
let scraperInstance: EshopScraper | null = null

export function getScraper(): EshopScraper {
  if (!scraperInstance) {
    scraperInstance = new EshopScraper()
  }
  return scraperInstance
}
