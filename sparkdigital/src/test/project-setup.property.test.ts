import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

/**
 * Property 1: Project structure validation
 * Feature: sparkdigital-website, Property 1: Project structure validation
 * Validates: Requirements 1.1
 */
describe('Project Setup Validation', () => {
  it('should have TanStarter foundation with required dependencies', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        // Validate package.json exists and has required dependencies
        const packageJsonPath = resolve(process.cwd(), 'package.json')
        expect(existsSync(packageJsonPath)).toBe(true)
        
        const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'))
        
        // Validate TanStack dependencies are present
        const requiredDeps = [
          '@tanstack/react-query',
          '@tanstack/react-router',
          '@tanstack/react-start'
        ]
        
        requiredDeps.forEach(dep => {
          expect(packageJson.dependencies).toHaveProperty(dep)
        })
        
        // Validate React and TypeScript are present
        expect(packageJson.dependencies).toHaveProperty('react')
        expect(packageJson.dependencies).toHaveProperty('react-dom')
        expect(packageJson.devDependencies).toHaveProperty('typescript')
        
        return true
      }),
      { numRuns: 100 }
    )
  })

  it('should have proper TypeScript configuration', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const tsconfigPath = resolve(process.cwd(), 'tsconfig.json')
        expect(existsSync(tsconfigPath)).toBe(true)
        
        const tsconfig = JSON.parse(readFileSync(tsconfigPath, 'utf-8'))
        
        // Validate essential TypeScript compiler options
        expect(tsconfig.compilerOptions).toBeDefined()
        expect(tsconfig.compilerOptions.strict).toBe(true)
        expect(tsconfig.compilerOptions.jsx).toBeDefined()
        
        return true
      }),
      { numRuns: 100 }
    )
  })

  it('should have Vite configuration with TanStack plugins', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const viteConfigPath = resolve(process.cwd(), 'vite.config.ts')
        expect(existsSync(viteConfigPath)).toBe(true)
        
        const viteConfig = readFileSync(viteConfigPath, 'utf-8')
        
        // Validate TanStack plugins are configured
        expect(viteConfig).toContain('tanstackStart')
        expect(viteConfig).toContain('@tanstack/devtools-vite')
        expect(viteConfig).toContain('@vitejs/plugin-react')
        
        return true
      }),
      { numRuns: 100 }
    )
  })

  it('should have proper project structure with required directories', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const requiredDirs = [
          'src',
          'src/components',
          'src/routes',
          'src/lib',
          'public'
        ]
        
        requiredDirs.forEach(dir => {
          const dirPath = resolve(process.cwd(), dir)
          expect(existsSync(dirPath)).toBe(true)
        })
        
        return true
      }),
      { numRuns: 100 }
    )
  })

  it('should have TanStack Router configuration', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const routerPath = resolve(process.cwd(), 'src/router.tsx')
        expect(existsSync(routerPath)).toBe(true)
        
        const routerConfig = readFileSync(routerPath, 'utf-8')
        
        // Validate router setup with QueryClient integration
        expect(routerConfig).toContain('createRouter')
        expect(routerConfig).toContain('QueryClient')
        expect(routerConfig).toContain('setupRouterSsrQueryIntegration')
        
        return true
      }),
      { numRuns: 100 }
    )
  })

  it('should have route tree generation', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const routeTreePath = resolve(process.cwd(), 'src/routeTree.gen.ts')
        expect(existsSync(routeTreePath)).toBe(true)
        
        const routeTree = readFileSync(routeTreePath, 'utf-8')
        
        // Validate route tree is properly generated
        expect(routeTree).toContain('TanStack Router')
        expect(routeTree).toContain('routeTree')
        
        return true
      }),
      { numRuns: 100 }
    )
  })
})