import { describe, it, expect } from "vitest"
import {
  sanitizeInput,
  escapeHtml,
  sanitizeUrl,
  detectScriptInjection,
  sanitizeObject,
} from "@/lib/security"

describe("Security: Script Injection & XSS Vulnerability Resolution", () => {
  describe("sanitizeInput", () => {
    it("strips standard <script> tags and inner malicious code", () => {
      const malicious = '<script>alert("XSS Attack!");</script>'
      expect(sanitizeInput(malicious)).toBe("")
    })

    it("strips <script> tags while preserving surrounding legitimate text", () => {
      const input = 'Hello <script>alert("hacked")</script> World'
      expect(sanitizeInput(input)).toBe("Hello  World")
    })

    it("handles case-varied script tags (e.g. <sCrIpt>, <SCRIPT>)", () => {
      expect(sanitizeInput('<sCrIpt>alert(1)</sCrIpt>')).toBe("")
      expect(sanitizeInput('<SCRIPT SRC="http://evil.com/xss.js"></SCRIPT>')).toBe("")
      expect(sanitizeInput('<ScRiPt type="text/javascript">document.cookie</ScRiPt>')).toBe("")
    })

    it("neutralizes unclosed or malformed script tags", () => {
      expect(sanitizeInput('<script src="http://evil.com/xss.js">')).toBe("")
      expect(sanitizeInput('legit text <script>evil')).toBe("legit text")
      expect(sanitizeInput('</script>stray close tag')).toBe("stray close tag")
    })

    it("prevents nested script tag filter bypass attempts (<<script>script>)", () => {
      const nested = '<scr<script>ipt>alert(1)</script>'
      expect(sanitizeInput(nested)).toBe("")

      const doubleNested = '<<script>script>alert("bypass")<</script>/script>'
      expect(sanitizeInput(doubleNested)).toBe("")
    })

    it("strips dangerous executable and embedding tags (iframe, object, embed, applet, meta)", () => {
      expect(sanitizeInput('<iframe src="javascript:alert(1)"></iframe>')).toBe("")
      expect(sanitizeInput('<object data="malicious.swf"></object>')).toBe("")
      expect(sanitizeInput('<embed src="evil.swf">')).toBe("")
      expect(sanitizeInput('<meta http-equiv="refresh" content="0;url=http://evil.com">')).toBe("")
      expect(sanitizeInput('<link rel="stylesheet" href="javascript:alert(1)">')).toBe("")
    })

    it("strips inline event handler attributes from HTML elements", () => {
      expect(sanitizeInput('<img src="x" onerror="alert(1)">')).toBe('<img src="x">')
      expect(sanitizeInput('<svg onload="alert(document.domain)">')).toBe('<svg>')
      expect(sanitizeInput('<body onload=alert(1)>')).toBe('<body>')
      expect(sanitizeInput('<div onmouseover="stealTokens()" onclick="hack()">Test</div>')).toBe('<div>Test</div>')
      expect(sanitizeInput('<input autofocus onfocus="alert(1)">')).toBe('<input autofocus>')
      expect(sanitizeInput('<details open ontoggle="alert(1)">')).toBe('<details open>')
    })

    it("neutralizes dangerous pseudo-protocols like javascript: and vbscript:", () => {
      expect(sanitizeInput('<a href="javascript:alert(1)">Click</a>')).toBe('<a href="alert(1)">Click</a>')
      expect(sanitizeInput('javascript:alert(document.cookie)')).toBe('alert(document.cookie)')
      expect(sanitizeInput('vbscript:msgbox(1)')).toBe('msgbox(1)')
      expect(sanitizeInput('data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==')).toBe('PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==')
    })

    it("strips null bytes used to bypass filters", () => {
      expect(sanitizeInput('hello\0<script>alert(1)</script>world')).toBe('helloworld')
    })

    it("respects stripAllTags option to return pure text", () => {
      const input = '<p>This is <strong>important</strong> text.</p>'
      expect(sanitizeInput(input, { stripAllTags: true })).toBe("This is important text.")
    })

    it("respects escapeSpecialChars option", () => {
      const input = 'Math: 5 < 10 & 10 > 5'
      expect(sanitizeInput(input, { escapeSpecialChars: true })).toBe("Math: 5 &lt; 10 &amp; 10 &gt; 5")
    })

    it("safely handles null, undefined, numbers, and booleans", () => {
      expect(sanitizeInput(null)).toBe("")
      expect(sanitizeInput(undefined)).toBe("")
      expect(sanitizeInput(12345)).toBe("12345")
      expect(sanitizeInput(false)).toBe("false")
    })
  })

  describe("escapeHtml", () => {
    it("escapes special HTML characters (&, <, >, \", ')", () => {
      expect(escapeHtml('<script>alert("XSS & fun\'s")</script>')).toBe(
        '&lt;script&gt;alert(&quot;XSS &amp; fun&#x27;s&quot;)&lt;/script&gt;'
      )
    })

    it("returns empty string for non-string input", () => {
      expect(escapeHtml(null as unknown as string)).toBe("")
      expect(escapeHtml(undefined as unknown as string)).toBe("")
    })

    it("leaves safe characters untouched", () => {
      expect(escapeHtml("Hello World 123!@#$^*()_+-=")).toBe("Hello World 123!@#$^*()_+-=")
    })
  })

  describe("sanitizeUrl", () => {
    it("rejects javascript: and vbscript: URIs, returning default fallback", () => {
      expect(sanitizeUrl("javascript:alert(1)")).toBe("#")
      expect(sanitizeUrl("JAVASCRIPT:alert(1)")).toBe("#")
      expect(sanitizeUrl("javascript:void(0)")).toBe("#")
      expect(sanitizeUrl("vbscript:alert(1)")).toBe("#")
      expect(sanitizeUrl("data:text/html,<script>alert(1)</script>")).toBe("#")
    })

    it("allows safe absolute and relative URLs", () => {
      expect(sanitizeUrl("https://example.com/exam")).toBe("https://example.com/exam")
      expect(sanitizeUrl("http://localhost:3000/dashboard")).toBe("http://localhost:3000/dashboard")
      expect(sanitizeUrl("/student/exams/exam-1")).toBe("/student/exams/exam-1")
      expect(sanitizeUrl("mailto:support@examflow.com")).toBe("mailto:support@examflow.com")
    })

    it("uses custom fallback if provided", () => {
      expect(sanitizeUrl("javascript:bad()", "/safe-fallback")).toBe("/safe-fallback")
    })
  })

  describe("detectScriptInjection", () => {
    it("flags script tags", () => {
      const result = detectScriptInjection("<script>alert(1)</script>")
      expect(result.hasInjection).toBe(true)
      expect(result.patterns).toContain("script_tag")
    })

    it("flags inline event handlers", () => {
      const result = detectScriptInjection('<img src="x" onerror="alert(1)">')
      expect(result.hasInjection).toBe(true)
      expect(result.patterns).toContain("event_handler")
    })

    it("flags dangerous protocols", () => {
      const result = detectScriptInjection("javascript:alert(1)")
      expect(result.hasInjection).toBe(true)
      expect(result.patterns).toContain("dangerous_protocol")
    })

    it("flags iframe or object tags", () => {
      const result = detectScriptInjection("<iframe>test</iframe>")
      expect(result.hasInjection).toBe(true)
      expect(result.patterns).toContain("dangerous_tag")
    })

    it("returns false for benign input", () => {
      const result = detectScriptInjection("This is an ordinary essay response about algorithms.")
      expect(result.hasInjection).toBe(false)
      expect(result.patterns).toHaveLength(0)
    })
  })

  describe("sanitizeObject", () => {
    it("recursively sanitizes strings within nested objects and arrays", () => {
      const dirtyPayload = {
        title: "Calculus Exam <script>steal()</script>",
        description: '<img src=x onerror=alert("hacked")> Legitimate description',
        author: {
          name: "Dr. Smith <script>evil()</script>",
          bio: "Math professor",
        },
        tags: ["math", "calculus", "<script>badTag</script>"],
        count: 42,
        isActive: true,
      }

      const clean = sanitizeObject(dirtyPayload)

      expect(clean.title).toBe("Calculus Exam")
      expect(clean.description).toBe('<img src=x> Legitimate description')
      expect(clean.author.name).toBe("Dr. Smith")
      expect(clean.author.bio).toBe("Math professor")
      expect(clean.tags).toEqual(["math", "calculus", ""])
      expect(clean.count).toBe(42)
      expect(clean.isActive).toBe(true)
    })

    it("handles primitives and null values safely", () => {
      expect(sanitizeObject(null)).toBeNull()
      expect(sanitizeObject(undefined)).toBeUndefined()
      expect(sanitizeObject("  <script>x</script>hello  ")).toBe("hello")
      expect(sanitizeObject(123)).toBe(123)
    })
  })
})
