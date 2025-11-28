import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface SpendingAnalysis {
  analysis: string;
  recommendations: string;
}

export async function analyzeSpending(
  transactions: { category: string; amount: string; type: string; note: string }[],
  totalIncome: number,
  totalExpenses: number,
  savingsRate: number
): Promise<SpendingAnalysis> {
  const categoryBreakdown = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
      return acc;
    }, {} as Record<string, number>);

  const prompt = `You are a personal finance advisor. Analyze the following spending data and provide insights.

User's Financial Summary:
- Total Income: $${totalIncome.toFixed(2)}
- Total Expenses: $${totalExpenses.toFixed(2)}
- Net Balance: $${(totalIncome - totalExpenses).toFixed(2)}
- Savings Rate: ${savingsRate.toFixed(1)}%

Expense Breakdown by Category:
${Object.entries(categoryBreakdown)
  .sort((a, b) => b[1] - a[1])
  .map(([cat, amount]) => `- ${cat}: $${amount.toFixed(2)} (${((amount / totalExpenses) * 100).toFixed(1)}%)`)
  .join('\n')}

Recent Transaction Notes:
${transactions.slice(0, 10).map(t => `- ${t.category}: "${t.note}" ($${parseFloat(t.amount).toFixed(2)})`).join('\n')}

Provide your response in JSON format with two fields:
1. "analysis": 3-4 key insights about their spending patterns (each on a new line)
2. "recommendations": 3-4 actionable tips to improve their finances (each on a new line)

Keep each point concise (under 100 characters) and actionable.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a helpful and encouraging personal finance advisor. Provide clear, actionable insights without being preachy. Focus on patterns and specific improvement opportunities. Respond with JSON format only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 1024,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      analysis: result.analysis || "Unable to generate analysis at this time.",
      recommendations: result.recommendations || "Keep tracking your expenses for personalized recommendations.",
    };
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to analyze spending patterns. Please try again later.");
  }
}
