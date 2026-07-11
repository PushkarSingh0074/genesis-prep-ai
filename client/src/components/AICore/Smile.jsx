import { motion } from "framer-motion";

function Smile({ state }) {

  let animate = {};

  if (state === "speaking") {

    animate = {

      width:[80,110,80],

      height:[10,30,10],

      borderRadius:[
        "0 0 100px 100px",
        "50%",
        "0 0 100px 100px"
      ]

    };

  }

  else if(state==="thinking"){

    animate={

      rotate:[-2,2,-2]

    };

  }

  else{

    animate={

      width:[80,90,80]

    };

  }

  return(

<motion.div

className="ai-smile"

animate={animate}

transition={

{

repeat:Infinity,

duration:1

}

}

/>

  );

}

export default Smile;