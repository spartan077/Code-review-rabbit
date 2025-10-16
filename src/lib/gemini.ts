import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

export const genAI = new GoogleGenerativeAI(API_KEY);

export async function analyzeCode(files: Array<{ name: string; content: string; language: string }>) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-pro' });

  const filesContext = files.map((f, idx) => 
    `File ${idx + 1}: ${f.name} (${f.language})\n\`\`\`${f.language}\n${f.content}\n\`\`\``
  ).join('\n\n');

  const prompt = `You are an expert code reviewer. Analyze these code files thoroughly for EVERY SINGLE ISSUE. Be extremely detailed and catch ALL problems.

CRITICAL: You must detect and report every single issue in the code. Do not skip any lines with problems.

ANALYZE THESE FILES COMPREHENSIVELY:

SECURITY ISSUES (error severity):
- Hardcoded passwords, API keys, secrets, tokens, or credentials
- SQL injection vulnerabilities from string concatenation
- Unvalidated user input that could lead to injection attacks
- File path traversal vulnerabilities
- Missing authentication or authorization checks
- Storing sensitive data in plain text
- Unencrypted data transmission
- Command injection risks
- XSS vulnerabilities in web code
- CSRF vulnerabilities
- Insecure random number generation for security purposes

CODE QUALITY ISSUES:
- Global variables and global state
- Poor variable and function naming conventions
- Missing type hints or type annotations
- Functions with too many parameters (more than 4-5)
- Functions that are too long or complex (over 20-30 lines)
- Deep nesting levels (more than 3-4 levels)
- Unused variables, functions, or imports
- Inconsistent naming conventions (camelCase vs snake_case)
- Mutable default arguments
- Missing constructor/initialization methods
- Poor class design and structure
- Violations of single responsibility principle
- Tight coupling between components

ERROR HANDLING ISSUES:
- Bare except clauses (catch-all exceptions)
- Missing error handling for critical operations
- Silent failures with empty catch blocks
- Division by zero without checks
- Null/undefined pointer dereferences
- Array/index out of bounds access
- Resource leaks (files, connections, memory)
- Improper exception propagation
- Missing validation of external inputs
- No fallback mechanisms

BEST PRACTICES VIOLATIONS:
- Code at module level without proper guards
- Functions with side effects
- Unreachable code after return statements
- Memory inefficient operations
- Code duplication and copy-paste programming
- Magic numbers without constants or explanations
- Improper use of inheritance or composition
- Violation of DRY (Don't Repeat Yourself) principle
- Improper resource management
- Missing abstraction layers
- Improper use of design patterns

STYLE ISSUES:
- Missing spaces around operators
- Inconsistent indentation
- Lines too long (over 80-120 characters)
- Improper comment formatting
- Missing or poor comments
- Inconsistent brace placement
- Mixed coding styles in same file

PERFORMANCE ISSUES:
- Inefficient algorithms (O(n²) when O(n log n) possible)
- Nested loops for simple operations
- String concatenation in loops
- Inefficient data structure usage
- Memory leaks and excessive memory usage
- Unnecessary object creation
- Inefficient I/O operations
- Missing caching opportunities
- Database query inefficiencies
- Redundant computations

DOCUMENTATION ISSUES:
- Missing docstrings for functions and classes
- Missing file/module documentation
- Poor or unclear documentation
- Documentation that doesn't match code
- Missing parameter descriptions
- Missing return value documentation
- Missing examples in documentation
- Outdated documentation

IMPORTANT:
- Analyze EVERY line of code for potential issues
- Report ALL issues you find with specific line numbers
- Use proper severity levels based on impact
- Be extremely thorough and comprehensive
- Look for patterns of poor coding practices
- Consider the specific programming language conventions
- Check for both obvious and subtle issues

${filesContext}

For each file, provide a JSON response with this exact structure:
{
  "files": [
    {
      "fileName": "filename.ext",
      "metrics": {
        "modularity": 0-100,
        "readability": 0-100,
        "maintainability": 0-100,
        "performance": 0-100,
        "security": 0-100,
        "documentation": 0-100,
        "bestPractices": 0-100
      },
      "issues": [
        {
          "lineNumber": number,
          "severity": "error" | "warning" | "info",
          "category": "security" | "performance" | "bug" | "style" | "documentation",
          "description": "specific issue description",
          "suggestedFix": "how to fix it"
        }
      ]
    }
  ]
}

SEVERITY GUIDELINES:
- error: Security vulnerabilities, crashes, data corruption, severe performance issues
- warning: Code quality issues, potential bugs, poor practices
- info: Documentation, minor style issues, optimization opportunities

CRITICAL: You must catch ALL issues. Be extremely thorough and report every single problem found.`;

  const result = await model.generateContent(prompt);
  const response = result.response.text();
  
  // Extract JSON from markdown code blocks if present
  const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/```\n([\s\S]*?)\n```/);
  const jsonText = jsonMatch ? jsonMatch[1] : response;
  
  try {
    const analysis = JSON.parse(jsonText);
    
    // Get the original file contents for comment filtering
    const originalFiles = files;
    
    // Filter out issues on comment lines for each file
    analysis.files = analysis.files.map((file: any, index: number) => {
      const originalFile = originalFiles[index];
      if (!originalFile || !originalFile.content) {
        return file;
      }
      
      const lines = originalFile.content.split('\n');
      const filteredIssues = file.issues.filter((issue: any) => {
        const lineIndex = issue.lineNumber - 1; // Convert to 0-based index
        if (lineIndex < 0 || lineIndex >= lines.length) return true; // Keep if line number is invalid

        const line = lines[lineIndex].trim();

        // Only filter out lines that are PURE comments - be very conservative
        // Remove inline comments for checking but keep the line if there's actual code
        const lineWithoutInlineComment = line
          .replace(/#.*$/, '') // Remove Python inline comments
          .replace(/\/\/.*$/, '') // Remove JavaScript/C++ inline comments
          .replace(/\/\*[\s\S]*?\*\//g, ''); // Remove block comments

        const codePart = lineWithoutInlineComment.trim();

        // If there's no actual code, it's probably a comment line
        if (codePart === '' ||
            line.startsWith('#') || // Pure Python comment
            line.startsWith('//') || // Pure C-style comment
            line.startsWith('/*') || // Block comment start
            (line.startsWith('*') && !line.startsWith('* ')) || // Block comment continuation (but allow "* " as it might be a declaration)
            line.startsWith('"""') || // Python docstring
            line.startsWith("'''") || // Python docstring
            line.startsWith('<!--')) { // HTML comment
          return false; // Filter out this issue
        }

        // Keep issues on lines that have actual code (even with comments)
        return true;
      });
      
      return {
        ...file,
        issues: filteredIssues
      };
    });
    
    return analysis;
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    console.error('Response text:', response);

    // Try to extract some basic issues manually if JSON parsing fails
    const fallbackAnalysis = files.map((file) => {
      const lines = file.content.split('\n');
      const issues = [];

      // Basic security checks
      lines.forEach((line, index) => {
        const lineNum = index + 1;
        const trimmedLine = line.trim();

        // Check for hardcoded passwords
        if (/password|pwd|secret|key|token/i.test(trimmedLine) && /=|:/.test(trimmedLine)) {
          if (!/process\.env|import|getenv|Config/i.test(trimmedLine)) {
            issues.push({
              lineNumber: lineNum,
              severity: 'error',
              category: 'security',
              description: 'Potential hardcoded credential detected',
              suggestedFix: 'Use environment variables or secure configuration instead of hardcoding credentials'
            });
          }
        }

        // Check for SQL injection risks
        if (/\+.*id|\+.*user|\+.*data/.test(trimmedLine) && /SELECT|INSERT|UPDATE|DELETE/.test(trimmedLine)) {
          issues.push({
            lineNumber: lineNum,
            severity: 'error',
            category: 'security',
            description: 'Potential SQL injection vulnerability',
            suggestedFix: 'Use parameterized queries or prepared statements instead of string concatenation'
          });
        }

        // Check for bare except clauses
        if (/except\s*:/i.test(trimmedLine) && !/except\s+\w+/i.test(trimmedLine)) {
          issues.push({
            lineNumber: lineNum,
            severity: 'warning',
            category: 'style',
            description: 'Bare except clause detected',
            suggestedFix: 'Specify the exception types you want to catch (e.g., except ValueError:)'
          });
        }

        // Check for global variables
        if (/^[a-zA-Z_][a-zA-Z0-9_]*\s*=\s*[^=]/.test(trimmedLine) && index > 0 && index < lines.length - 5) {
          issues.push({
            lineNumber: lineNum,
            severity: 'warning',
            category: 'style',
            description: 'Global variable detected',
            suggestedFix: 'Consider encapsulating in a class or function, or use constants'
          });
        }
      });

      return {
        fileName: file.name,
        metrics: {
          modularity: Math.max(20, 80 - issues.filter(i => i.category === 'style').length * 5),
          readability: Math.max(20, 80 - issues.filter(i => i.category === 'style').length * 3),
          maintainability: Math.max(20, 80 - issues.length * 2),
          performance: Math.max(20, 90 - issues.filter(i => i.category === 'performance').length * 10),
          security: Math.max(0, 100 - issues.filter(i => i.category === 'security').length * 30),
          documentation: 30, // Can't easily detect documentation issues
          bestPractices: Math.max(20, 80 - issues.filter(i => i.category === 'style').length * 4)
        },
        issues
      };
    });

    return {
      files: fallbackAnalysis
    };
  }
}

export async function autoFixCode(fileName: string, content: string, issues: Array<{ description: string; suggestedFix: string }>) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-pro' });

  const issuesText = issues.map((issue, idx) => 
    `${idx + 1}. ${issue.description}\n   Fix: ${issue.suggestedFix}`
  ).join('\n\n');

  const prompt = `Fix all the following issues in this code file (${fileName}):

Issues to fix:
${issuesText}

Original code:
\`\`\`
${content}
\`\`\`

Provide ONLY the corrected code without any explanation or markdown formatting.`;

  const result = await model.generateContent(prompt);
  return result.response.text().replace(/```[\w]*\n?/g, '').trim();
}
