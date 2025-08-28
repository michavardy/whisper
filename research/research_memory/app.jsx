// API component (just a helper function)
function API() {
    const fetchStatus = async () => {
      const res = await fetch("http://localhost:3013/health");
      return res.json();
    };
    return { fetchStatus };
  }
  

  
  // Render component displays status + QR
  function Render() {
    const [status, setStatus] = React.useState("Loading...");
    // Fetch /health immediately
    React.useEffect(() => {
      const { fetchStatus } = API();
      const load = async () => {
        try {
          const data = await fetchStatus();
          setStatus( data.status);
        } catch (err) {
          console.error(err);
          setStatus("Error fetching status");
        }
      };
      load();
    }, []);
  
    return (
      <div style={{ textAlign: "center", marginTop: "2rem" }}>
        <h1>status: {status}</h1>
      </div>
    );
  }
  
  // Mount React
  const root = ReactDOM.createRoot(document.getElementById("root"));
  root.render(<Render />);
  