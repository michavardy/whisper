// API component (just a helper function)
function API() {
    const fetchStatus = async () => {
      const res = await fetch("http://localhost:3012/health");
      return res.json();
    };
    return { fetchStatus };
  }
  
  function WS({ onQR, parentEmail, childName }) {
    React.useEffect(() => {
      const ws = new WebSocket("ws://localhost:3012");
  
      ws.onopen = () => {
        console.log("WebSocket connected");
        ws.send(
          JSON.stringify({
            type: "metadata",
            parentEmail,
            childName,
          })
        );
      };
  
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.qr) onQR(data.qr);
          if (data.message) console.log("Message from WA:", data.message);
        } catch (err) {
          console.error("Invalid WS message:", err);
        }
      };
  
      ws.onerror = (err) => console.error("WebSocket error:", err);
  
      return () => ws.close();
    }, [onQR, parentEmail, childName]);
  
    return null;
  }
  
  // Render component displays status + QR
  function Render() {
    const [status, setStatus] = React.useState("Loading...");
    const [qr, setQR] = React.useState(null);
    const parentEmail = "queenheart@wonderland.com";
    const childName = "alice wonderland";
  
    // Fetch /health immediately
    React.useEffect(() => {
      const { fetchStatus } = API();
      const load = async () => {
        try {
          const data = await fetchStatus();
          setStatus("status " + data.status);
        } catch (err) {
          console.error(err);
          setStatus("Error fetching status");
        }
      };
      load();
    }, []);
  
    return (
      <div style={{ textAlign: "center", marginTop: "2rem" }}>
        <h1>{status}</h1>
        <WS onQR={setQR} parentEmail={parentEmail} childName={childName} />
        {qr ? (
          <img
            src={qr}
            alt="QR Code"
            style={{ width: "300px", height: "300px", marginTop: "1rem" }}
          />
        ) : (
          <p>Waiting for QR code... (scan with WhatsApp Web)</p>
        )}
      </div>
    );
  }
  
  // Mount React
  const root = ReactDOM.createRoot(document.getElementById("root"));
  root.render(<Render />);
  