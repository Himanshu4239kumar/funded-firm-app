// src/components/TradingRules.tsx
import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonIcon
} from '@ionic/react';
import { useHistory } from 'react-router-dom'; 
import { chevronDownOutline, chatbubbleEllipsesOutline, arrowBackOutline  } from 'ionicons/icons';
import './TradingRules.css';

// --- DATA STRUCTURE FOR RULES ---
const ruleHeadings = [
  "1. Trade What You Want & How You Want It",
  "2. Trade Without Constraints",
  "3. Trading Framework",
  "4. Destructive Trading Habits",
  "5. Payout Policy",
  "6. Refund",
  "7. Disclaimer"
];

// Reusable components for data
const RenderHeading1 = () => (
  <>
    <p>At <span className="highlight-green">FundedFirm</span>, we recognize that professional traders require not just access to markets, but the right set of conditions to execute their strategies with precision.</p>
    <p>That’s why our trading infrastructure is built to support a wide range of instruments and provide meaningful leverage, all without unnecessary restrictions.</p>
    
    <div className="rule-subtitle">1.1 Tradable Instruments</div>
    <p>We offer a carefully curated suite of global markets, enabling you to diversify, or specialize based on your strategy and risk appetite. Our accounts support trading in:</p>
    <ul>
      <li>Foreign Exchange (Forex)</li>
      <li>Precious Metals</li>
      <li>Indices</li>
      <li>Energy Commodities</li>
      <li>Digital currency</li>
    </ul>

    <div className="rule-subtitle">1.2 Leverage Policy</div>
    <p>We understand that leverage, when used responsibly, is a key tool in a trader’s arsenal, whether for managing capital efficiency or maximizing opportunity in high-conviction setups. That’s why we provide:</p>
    
    <table className="leverage-table">
      <thead>
        <tr><th>Asset Class</th><th>Leverage</th></tr>
      </thead>
      <tbody>
        <tr><td>Forex</td><td>1:100</td></tr>
        <tr><td>Metals</td><td>1:100</td></tr>
        <tr><td>Indices</td><td>1:100</td></tr>
        <tr><td>Energies</td><td>1:100</td></tr>
        <tr><td>Digital currency</td><td>1:50</td></tr>
      </tbody>
    </table>
    <p>It is designed to give you room to operate effectively, even during volatile market phases.</p>
  </>
);

const RenderHeading2 = () => (
  <>
    <div className="rule-subtitle" style={{marginTop: 0}}>2.1 Weekend & Overnight Holding</div>
    <p>At FundedFirm, we understand that trades don’t always end neatly within a single session. Some setups need time to play out.</p>
    <p>That’s why we place no restrictions on overnight or weekend holding. You are free to carry positions across sessions or even over the weekend if that’s what your strategy demands. Whether you’re holding a swing position through macro events or simply riding out a multi-day trend, you’ll never be stopped out because of arbitrary firm rules.</p>
    
    <div className="rule-subtitle">2.2 News Trading Allowed</div>
    <p>News events are part of the market, not an exception to it. We allow news trading in all its forms whether you’re reacting to central bank decisions, major economic releases, or geopolitical developments. If your edge lies in fundamental analysis or short-term volatility, trade it. You’re trusted to be responsible, and given full access to capitalize on opportunity even when the markets are moving fast.</p>

    <div className="rule-subtitle">2.3 Take Your Time</div>
    <p>Relax, we don’t believe in artificial pressure. That’s why we give you ample time to pass the challenge whether it takes a few days or a few weeks. Trade at your own pace, there’s no maximum time limit to the number of days you can take to pass the challenge. Focus on consistency, stay disciplined, and let your strategy do the work.</p>
  </>
);

const step1Content = [
  <RenderHeading1 />,
  <RenderHeading2 />,
  // 3. Trading Framework (STEP 1)
  <>
    <p>At FundedFirm, we follow two types of evaluation model : Step 1 and Step 2 designed to assess a trader’s discipline, consistency, and risk management. Each step comes with clearly defined rules and targets that must be followed throughout the challenge.</p>
    <p>Traders who successfully meet all the requirements while adhering to the rules will be promoted to a live funded account, where they can begin earning real payouts based on the profit-sharing structure of their chosen plan.</p>
    
    <div className="rule-subtitle">Minimum Trading Days</div>
    <p>Traders are required to trade for a minimum of 3 separate days during each step of the evaluation. This rule is in place to ensure consistent performance over time, rather than a single high-risk trade achieving the target in one attempt.</p>
    
    <div className="rule-subtitle">Trading Inactivity</div>
    <p>If there is no trading activity for 30 consecutive days, the account will be considered inactive and may be permanently disabled. This policy ensures that resources are reserved for committed traders and that evaluations reflect current trading behavior.</p>

    <div className="rule-subtitle">Profit Target</div>
    <p>To successfully pass each step, traders must achieve a profit target of <span className="highlight-green">10%</span> on their challenge account.</p>

    <div className="rule-subtitle">Maximum Daily Drawdown</div>
    <p>The daily drawdown is calculated as <span className="highlight-green">3%</span> of the higher value between your starting balance or starting equity at the beginning of the trading day. This limit is fixed for the day and does not increase based on intraday profits.</p>
    <p>Example: If your starting balance and equity on Day 1 are both $500, your drawdown limit is 3% of $500, which is $15. Your equity must stay above $485 throughout the day.</p>

    <div className="rule-subtitle">Maximum Overall Drawdown</div>
    <p>Your overall drawdown is fixed at <span className="highlight-green">6%</span> of your initial account balance. This means your equity or balance must stay above 94% of your starting amount at any time.</p>
    
    <div className="rule-subtitle">Breaching Drawdown Limits</div>
    <p>If your equity falls below the daily or overall drawdown limit at any point whether due to floating or closed losses, your account will be immediately breached and access permanently revoked.</p>
  </>,
  // 4. Destructive Trading Habits (STEP 1)
  <>
    <p>At FundedFirm, our goal is to support disciplined, thoughtful traders not just in passing a challenge, but in building a foundation for long-term success.</p>
    
    <div className="rule-subtitle">4.1 Gambling Behaviour</div>
    <p>Trading should be about strategy, not chance. No single trade should exceed 40% of your daily loss limit.<br/>
    <strong>For Example:</strong> On a $10,000 account, your daily drawdown is 3% ($300). That means no single trade should lose more than $120.</p>

    <div className="rule-subtitle">4.2 Conflicted Trade Bias</div>
    <p>Some traders attempt to reduce risk by placing opposite trades on the same pair, one long, one short, at different price levels. This creates artificial neutrality. For example: opening a buy on XAUUSD at 3220 and a sell at 3240 is not allowed.</p>

    <div className="rule-subtitle">4.3 Risk management rule</div>
    <p>For every trading pair, the minimum lot size placed in your order history for that pair will be considered as the base lot. Any position opened on the same pair must not exceed 5x of this base lot size.</p>
    <p><strong>Single Trade Dependency:</strong> Accounts where a significant portion of total profit (80% or more) is derived from one trade may be reviewed.</p>
  </>,
  // 5. Payout Policy (STEP 1)
  <>
    <div className="rule-subtitle" style={{marginTop: 0}}>Payout Eligibility</div>
    <p>To be eligible for any payout, a trader must generate at least 1% net profit on their live account size.</p>
    
    <div className="rule-subtitle">Payout Schedule</div>
    <p>Payouts will be disbursed on a monthly, biweekly, or weekly basis, depending on the plan selected at the time of enrollment.</p>
    <ul>
      <li>Monthly payout plan: up to 100% of shareable profits.</li>
      <li>Biweekly: 80% profit share.</li>
      <li>Weekly: 60% profit share.</li>
    </ul>
    <p>*Payouts for weekly and biweekly cycles will be released every Wednesday, starting from the second week after the account is opened.</p>
  </>,
  // 6. Refund (STEP 1)
  <p>All traders who pass the Evaluation will receive a refund of their fees along with their 4th reward.</p>,
  // 7. Disclaimer (STEP 1)
  <>
    <div className="rule-subtitle" style={{marginTop: 0}}>Slippage & Volatility Policy</div>
    <p>During high volatility or major news events, slippage may occur and orders (including stop-loss) can be executed at different prices based on real-time market liquidity and liquidity providers. If this results in a drawdown or rule breach, it will be considered a valid account violation.</p>
  </>
];

const step2Content = [
  <RenderHeading1 />,
  <RenderHeading2 />,
  // 3. Trading Framework (STEP 2)
  <>
    <p>At FundedFirm, we follow two types of evaluation model : Step 1 and Step 2 designed to assess a trader’s discipline, consistency, and risk management. Each step comes with clearly defined rules and targets that must be followed throughout the challenge.</p>
    <p>Traders who successfully meet all the requirements while adhering to the rules will be promoted to a live funded account.</p>
    
    <div className="rule-subtitle">Minimum Trading Days</div>
    <p>Traders are required to trade for a minimum of 3 separate days during each step of the evaluation.</p>
    
    <div className="rule-subtitle">Trading Inactivity</div>
    <p>If there is no trading activity for 30 consecutive days, the account will be considered inactive and may be permanently disabled.</p>

    <div className="rule-subtitle">Profit Target</div>
    <p>To successfully pass each step, traders must achieve a profit target of <span className="highlight-green">8%</span> and <span className="highlight-green">5%</span> in the phase 1 and phase 2 of their challenge account, respectively.</p>

    <div className="rule-subtitle">Maximum Daily Drawdown</div>
    <p>The daily drawdown is calculated as <span className="highlight-green">5%</span> of the higher value between your starting balance or starting equity at the beginning of the trading day.</p>
    <p>Example: if your starting balance and equity on Day 1 are both $500, your drawdown limit is $25, so your equity must stay above $475.</p>

    <div className="rule-subtitle">Maximum Overall Drawdown</div>
    <p>Your overall drawdown is fixed at <span className="highlight-green">10%</span> of your initial account balance. This means your equity or balance must never fall to or below 90% of your starting amount at any time.</p>
    
    <div className="rule-subtitle">Breaching Drawdown Limits</div>
    <p>If your equity falls below the daily or overall drawdown limit at any point whether due to floating or closed losses, your account will be immediately breached and access permanently revoked.</p>
  </>,
  // 4. Destructive Trading Habits (STEP 2)
  <>
    <p>At FundedFirm, our goal is to support disciplined, thoughtful traders not just in passing a challenge, but in building a foundation for long-term success.</p>
    
    <div className="rule-subtitle">4.1 Gambling Behaviour</div>
    <p>Trading should be about strategy, not chance. No single trade should exceed 40% of your daily loss limit.<br/>
    <strong>For Example:</strong> On a $10,000 account, your daily drawdown is 5% ($500). That means no single trade should lose more than $200.</p>

    <div className="rule-subtitle">4.2 Conflicted Trade Bias</div>
    <p>Some traders attempt to reduce risk by placing opposite trades on the same pair, one long, one short, at different price levels. This creates artificial neutrality. For example: opening a buy on XAUUSD at 3220 and a sell at 3240 is not allowed.</p>

    <div className="rule-subtitle">4.3 Risk management rule</div>
    <p>For every trading pair, the minimum lot size placed in your order history for that pair will be considered as the base lot. Any position opened on the same pair must not exceed 5x of this base lot size.</p>
    <p><strong>Single Trade Dependency:</strong> Accounts where a significant portion of total profit (80% or more) is derived from one trade may be reviewed.</p>
  </>,
  // 5. Payout Policy (STEP 2)
  <>
    <div className="rule-subtitle" style={{marginTop: 0}}>Payout Eligibility</div>
    <p>To be eligible for any payout, a trader must generate at least 1% net profit on their live account size.</p>
    
    <div className="rule-subtitle">Payout Schedule</div>
    <p>Payouts will be disbursed on a monthly, biweekly, or weekly basis, depending on the plan selected at the time of enrollment.</p>
    <ul>
      <li>Monthly payout plan: up to 100% of shareable profits.</li>
      <li>Biweekly: 80% profit share.</li>
      <li>Weekly: 60% profit share.</li>
    </ul>
    <p>*Payouts for weekly and biweekly cycles will be released every Wednesday, starting from the second week after the account is opened.</p>
  </>,
  // 6. Refund (STEP 2)
  <p>All traders who pass the Evaluation will receive a refund of their fees along with their 4th reward.</p>,
  // 7. Disclaimer (STEP 2)
  <>
    <div className="rule-subtitle" style={{marginTop: 0}}>Slippage & Volatility Policy</div>
    <p>During high volatility or major news events, slippage may occur and orders (including stop-loss) can be executed at different prices based on real-time market liquidity and liquidity providers. If this results in a drawdown or rule breach, it will be considered a valid account violation.</p>
  </>
];


const TradingRules: React.FC = () => {
  const history = useHistory();
  const [activeTab, setActiveTab] = useState<'step1' | 'step2'>('step1');
  const [expandedSection, setExpandedSection] = useState<number | null>(0); // 0 means first item is open by default

  const toggleSection = (index: number) => {
    if (expandedSection === index) {
      setExpandedSection(null); // Close if clicked again
    } else {
      setExpandedSection(index); // Open new section
    }
  };

  // Select the correct data array based on the active tab
  const currentContent = activeTab === 'step1' ? step1Content : step2Content;

  return (
    <IonPage>
      <IonHeader className="custom-header ion-no-border">
        <IonToolbar style={{ '--background': '#0b1014', '--color': '#fff' }}>
          <IonButtons slot="start">
            <button 
              onClick={() => history.goBack()} 
              style={{ 
                background: 'transparent', 
                color: '#ffffff', 
                border: 'none', 
                fontSize: '24px', 
                padding: '10px 15px',
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center' 
              }}
            >
              <IonIcon icon={arrowBackOutline} />
            </button>
          </IonButtons>
          <IonTitle className="header-title">Trading Rules</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="rules-page" scrollY={true}>
        
        {/* Toggle Segment */}
        <div className="segment-wrapper">
          <div className="segment-title">Trading Rules</div>
          <div className="custom-segment">
            <button 
              className={`segment-btn ${activeTab === 'step1' ? 'active' : ''}`}
              onClick={() => setActiveTab('step1')}
            >
              Step 1
            </button>
            <button 
              className={`segment-btn ${activeTab === 'step2' ? 'active' : ''}`}
              onClick={() => setActiveTab('step2')}
            >
              Step 2
            </button>
          </div>
        </div>

        {/* Accordion List */}
        <div className="rules-container">
          {ruleHeadings.map((heading, index) => {
            const isExpanded = expandedSection === index;
            
            return (
              <div className={`accordion-item ${isExpanded ? 'expanded' : ''}`} key={index}>
                <div className="accordion-header" onClick={() => toggleSection(index)}>
                  <span className="header-text">{heading}</span>
                  <IonIcon icon={chevronDownOutline} className="accordion-icon" />
                </div>
                
                {isExpanded && (
                  <div className="accordion-content">
                    {currentContent[index]}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </IonContent>

      {/* Floating Need Help Button */}
      <div className="fab-help">
        <IonIcon icon={chatbubbleEllipsesOutline} style={{fontSize: '18px'}} />
        Need Help?
      </div>

    </IonPage>
  );
};

export default TradingRules;